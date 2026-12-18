begin;
create table public.founder_profiles (
 id uuid primary key references auth.users(id) on delete restrict,
 name text not null check(length(trim(name)) between 1 and 120),
 active boolean not null default false
);
create table public.enquiries (
 id uuid primary key default gen_random_uuid(),
 reference text not null unique default ('CC-'||upper(replace(gen_random_uuid()::text,'-',''))),
 created_at timestamptz not null default now(),
 submission uuid not null unique,
 fingerprint text not null,
 name text not null,email text not null,company text not null,phone text,
 services text[] not null, budget text not null, timeline text not null,
 description text not null, consent boolean not null check(consent),
 attachment text unique,
 status text not null default 'New' check(status in ('New','Contacted','In Discussion','Proposal Sent','Negotiation','Converted','Lost')),
 founder_id uuid references public.founder_profiles,
 follow_up date,
 revision integer not null default 0
);
create index enquiries_recent on public.enquiries(created_at desc,id);
create index enquiries_duplicates on public.enquiries(fingerprint,created_at);
create table public.lead_notes(
 id uuid primary key default gen_random_uuid(),enquiry_id uuid not null references public.enquiries on delete cascade,
 founder_id uuid not null references public.founder_profiles,body text not null check(length(trim(body)) between 1 and 3000),
 created_at timestamptz not null default now()
);
create table public.lead_activity(
 id uuid primary key default gen_random_uuid(),enquiry_id uuid not null references public.enquiries on delete cascade,
 founder_id uuid references public.founder_profiles,event text not null,created_at timestamptz not null default now()
);
create index notes_for_lead on public.lead_notes(enquiry_id,created_at);
create index events_for_lead on public.lead_activity(enquiry_id,created_at);
create table public.lead_notifications(
 enquiry_id uuid not null references public.enquiries on delete cascade,
 audience text not null check(audience in ('client','founders')),
 state text not null default 'pending' check(state in ('pending','sending','failed','accepted')),
 attempts integer not null default 0, last_attempt timestamptz, provider_id text,
 primary key(enquiry_id,audience)
);
create table public.lead_limits(bucket text primary key,hits integer not null,expires timestamptz not null);
create index lead_limit_expiry on public.lead_limits(expires);
-- Only the server may use these tables. No direct access even with a signed-in browser JWT.
do $$
declare t text;
begin
 foreach t in array array['enquiries','founder_profiles','lead_notes','lead_activity','lead_notifications','lead_limits'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('create policy server_only on public.%I as restrictive for all to anon,authenticated using(false) with check(false)',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant select,insert,update,delete on public.%I to service_role',t);
 end loop;
end $$;

create function public.lead_limit(k text,maximum integer) returns boolean language plpgsql set search_path='' as $$
declare n integer;
begin
 delete from public.lead_limits where expires<=now();
 insert into public.lead_limits as l values(k,1,now()+interval '10 minutes')
 on conflict(bucket) do update set hits=l.hits+1 returning hits into n;
 return n<=maximum;
end $$;

create function public.create_lead(payload jsonb,request_id uuid,digest_key text,object_path text)
returns jsonb language plpgsql set search_path='' as $$
declare e public.enquiries;
begin
 perform pg_advisory_xact_lock(hashtextextended(digest_key,0));
 select * into e from public.enquiries where submission=request_id or
 (fingerprint=digest_key and created_at>now()-interval '10 minutes') order by created_at desc limit 1;
 if found then
  if e.fingerprint<>digest_key then raise exception 'key conflict'; end if;
  return jsonb_build_object('created',false,'reference',e.reference,'attachment',e.attachment);
 end if;
 insert into public.enquiries(submission,fingerprint,name,email,company,phone,services,budget,timeline,description,consent,attachment)
 values(request_id,digest_key,payload->>'name',payload->>'email',payload->>'company',payload->>'phone',
 array(select jsonb_array_elements_text(payload->'services')),payload->>'budget',payload->>'timeline',payload->>'description',(payload->>'consent')::boolean,object_path)
 returning * into e;
 insert into public.lead_activity(enquiry_id,event) values(e.id,'Enquiry received');
 insert into public.lead_notifications(enquiry_id,audience) values(e.id,'founders'),(e.id,'client');
 return jsonb_build_object('created',true,'reference',e.reference,'id',e.id);
end $$;

create function public.edit_lead(lead uuid,actor uuid,expected integer,new_status text,owner_id uuid,due date,note text)
returns boolean language plpgsql set search_path='' as $$
declare e public.enquiries; changes text[]:='{}';
begin
 if not exists(select 1 from public.founder_profiles where id=actor and active) then return false; end if;
 select * into e from public.enquiries where id=lead and revision=expected for update;
 if not found then return false; end if;
 if e.status<>new_status then changes:=array_append(changes,e.status||' → '||new_status); end if;
 if e.founder_id is distinct from owner_id then
 if owner_id is not null and not exists(select 1 from public.founder_profiles where id=owner_id and active) then return false; end if;
 changes:=array_append(changes,'Owner: '||coalesce((select name from public.founder_profiles where id=owner_id),'Unassigned')); end if;
 if e.follow_up is distinct from due then changes:=array_append(changes,'Follow-up: '||coalesce(due::text,'cleared'));end if;
 if length(trim(note))>0 then
 insert into public.lead_notes(enquiry_id,founder_id,body) values(lead,actor,note);
 changes:=array_append(changes,'Internal note added'); end if;
 if cardinality(changes)>0 then
 update public.enquiries set status=new_status,founder_id=owner_id,follow_up=due,revision=revision+1 where id=lead;
 insert into public.lead_activity(enquiry_id,founder_id,event) values(lead,actor,array_to_string(changes,' · '));
 end if;
 return true;
end $$;

create function public.claim_mail(lead uuid) returns setof public.lead_notifications language sql set search_path='' as $$
 update public.lead_notifications set state='sending',last_attempt=now(),attempts=attempts+1
 where enquiry_id=lead and (state in ('pending','failed') or (state='sending' and last_attempt<now()-interval '5 minutes')) returning *;
$$;
do $$
declare f text;
begin
 foreach f in array array['lead_limit(text,integer)','create_lead(jsonb,uuid,text,text)','edit_lead(uuid,uuid,integer,text,uuid,date,text)','claim_mail(uuid)'] loop
 execute 'revoke execute on function public.'||f||' from public,anon,authenticated';
 execute 'grant execute on function public.'||f||' to service_role';
 end loop;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('lead-briefs','lead-briefs',false,5242880,array['application/pdf','image/png','image/jpeg','application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
create policy lead_documents_private on storage.objects as restrictive for all to anon,authenticated
using(bucket_id<>'lead-briefs') with check(bucket_id<>'lead-briefs');
commit;
