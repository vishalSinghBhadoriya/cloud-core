# Cloud Core lead system

## Local setup

Use Node 22.13+ and run `npm ci`. Copy `.env.example` to `.env.local` once. On Windows use `Copy-Item .env.example .env.local`. Never commit populated files. Use separate staging recipients and data when testing. No paid add-ons are required by the code.

## Supabase

1. Create a Supabase project and use its SQL Editor to run [the migration](../supabase/migrations/202612180001_leads.sql) once as the project owner. Alternatively run `npx supabase login`, `npx supabase link --project-ref YOUR_REF` and `npx supabase db push` from the repository. Choose one method. Use the standard Auth, Storage and API roles and reserve the lead-briefs bucket name for this application.
2. Keep the public schema available to the Data API. The migration grants the service role table and RPC access. It revokes direct access from anon and authenticated and enables restrictive RLS policies. Even a logged-in browser must use the server dashboard. Keep the service key server-only. See [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
3. In Storage confirm that lead-briefs is private, the size cap is 5242880 bytes and the allowed types are PDF, DOCX, PNG and JPEG. Check the global Storage limit also permits this size. Never add a public access policy.
4. In Auth settings turn off new user signups, anonymous sign-in and unused providers. Keep password login enabled. In Authentication → Users create a confirmed account for each founder with a unique password delivered securely. Copy the Auth user UUID. Run the following in SQL Editor after replacing both placeholders.

```sql
insert into public.founder_profiles (id,name,active)
values ('FOUNDER_AUTH_UUID','FOUNDER_DISPLAY_NAME',true)
on conflict (id) do update set name=excluded.name, active=true;
```

No founder is seeded. Account creation alone confers no access. Sign in at /admin. The server checks [Auth user identity](https://supabase.com/docs/reference/javascript/auth-getuser) and active membership on every protected request. The HTTP-only SameSite Strict cookie is secure on HTTPS and lasts at most one hour. Sign in again after expiry. On departure set `update public.founder_profiles set active=false where id='FOUNDER_AUTH_UUID';`, revoke Auth sessions, remove the email from ENQUIRY_TO and reassign leads. Keep inactive records for history. Access JWTs may remain valid until expiry, so deactivate the profile immediately.

## Configuration

| Variable | Value |
| --- | --- |
| SITE_URL | Public origin, e.g. https://your-site.netlify.app or http://localhost:3000. Use that exact hostname and port. Used for canonical metadata, admin origin validation, founder links and Turnstile checks. |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY | Public Cloudflare widget key. The only setting embedded into client JavaScript. |
| TURNSTILE_SECRET_KEY | Server secret for the same widget. |
| SUPABASE_URL | Project URL from Supabase Connect. Server configuration. Storage URLs necessarily identify the project. |
| SUPABASE_PUBLISHABLE_KEY | Publishable API key used on the server for user authentication. |
| SUPABASE_SECRET_KEY | Supabase secret key with service_role privileges. Server only. |
| LEAD_SECRET | Stable server-only random HMAC key. Generate once with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Rotation invalidates active tickets and rate buckets. |
| TRUSTED_IP_HEADER | Only use a header overwritten by the trusted proxy on every request. Verify x-nf-client-connection-ip at the Netlify edge before setting it. Leave blank if unsure. Without it all requests share a bucket. |
| RESEND_API_KEY | Server-only sending key from the company Resend account. |
| ENQUIRY_FROM | Temporary sender `onboarding@resend.dev` or a sender on your verified domain. |
| ENABLE_CLIENT_ACKNOWLEDGEMENTS | Defaults to false. The resend.dev domain always disables client messages, including manual retries. |
| ENQUIRY_TO | Server-only comma-separated founder inboxes. First address receives To and others BCC. Separate from login permissions. |

Never log request bodies, cookies, private documents, signed URLs or secret values. The widget key must be present at build time. Avoid public prefixes on other values.

## Verification and private uploads

Create a managed Cloudflare Turnstile widget for the production hostname without protocol. Use a separate development widget allowing localhost. The server checks the single-use token, action enquiry and hostname through [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/). Allow the challenge frame and script from https://challenges.cloudflare.com and connections to your Supabase project if applying CSP. Missing configuration prevents real submissions.

The database limits each IP bucket to 20 intake requests and 10 login attempts per ten minutes. Each submitted address can start five verified submissions per ten minutes. A file uses two intake calls. After verification, the browser uploads directly to a random incoming path via a [signed upload URL](https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl). The separate application ticket binds the submission and metadata for ten minutes. The server checks size, type and structure and copies verified bytes to a new path. Private downloads require founder authorization to issue a 60-second bearer URL. Never forward it.

File validation is not malware scanning. Open documents in isolated viewers. Add malware scanning before distributing documents if required. The image decoder limits pixel count and large Office archives may be rejected. Schedule a regular sweep with `node --env-file=.env.local scripts/clean-briefs.mjs` from a trusted machine. It defaults to a dry run. Review the count before appending `--apply` to remove incoming or unreferenced files older than 24 hours. Use the Storage API for deletion.

## Resend and recovery

For the [Resend test domain](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), set ENQUIRY_FROM=onboarding@resend.dev, ENQUIRY_TO to the single company Gmail address associated with the Resend account, and ENABLE_CLIENT_ACKNOWLEDGEMENTS=false. Set RESEND_API_KEY privately. Restart the server. The Gmail address must match the Resend account. The dashboard shows client jobs as paused and company retries leave them untouched.

To switch, verify a custom domain in Resend using its required DNS records. Set ENQUIRY_FROM to an address on that verified domain, check the API key has sending access and set ENABLE_CLIENT_ACKNOWLEDGEMENTS=true. Restart or redeploy. Existing paused jobs are never bulk sent. A manual retry on an older lead can then send its pending client acknowledgement, so check before retrying.

 A transaction inserts each New lead, its reference, the first activity and separate founder and client notification jobs. The confirmation page reports database receipt only. An accepted job records the provider ID. Check Resend for actual inbox delivery, bounces and suppressions.

In /admin open the enquiry, check Notifications and use Retry pending or failed emails after resolving configuration or provider failures. Interrupted sending jobs can be reclaimed after five minutes. Accepted jobs are skipped. Retries use [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys). Inspect the provider log before retrying an uncertain timeout outside the provider window. Changing recipients or templates mid-retry can cause a payload mismatch. Review failed or pending jobs regularly. Retries are manual.

## Netlify and release checks

1. After approval import the private repository into Netlify, select Next.js auto-detection and the repository root. Use Node 22.13+, build command `npm run build`, default output `.next` and the [Netlify Next.js adapter](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/). Keep the API and dynamic admin routes enabled. Do not use static export or an SPA fallback.
2. Under project environment variables add all runtime settings to Functions. Make SITE_URL and the public widget key available to builds as well. Use the final HTTPS origin, redirect aliases and rebuild after any change. Never give untrusted previews production credentials.
3. Run `npm run test:leads`, `npm run check`, `npm run lint`, `npm run build` and `npm run test:lead-browser`. The last check requires Edge, a build without the public widget key and a free local port 3178. It starts an isolated preview and a temporary HTTP fixture for Auth and dashboard data. No live enquiry or email is sent. PostgreSQL checks use in-memory PGlite with Auth and Storage schema stubs.
4. On configured staging, use a permitted test recipient to verify an enquiry, duplicate retry, attachment near 5 MB, private URL expiry, issue of a new download URL, consent and Turnstile rejection. Check both mail records and inboxes. Test a provider failure, then retry. Confirm inactive founder denial, concurrent edits, follow-ups, notes, filtered CSV, sign-out, robots and sitemap. Check function duration, upload policies and free plan quotas before opening traffic.
5. Limit exports to founders and remove them when no longer needed. Establish retention and backup procedures and review the public privacy copy against actual practices. Deleting an enquiry cascades to notes, activity and jobs. Remove the associated Storage file and review retained emails separately.
