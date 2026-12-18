// Disposable PostgreSQL and local adapters only. No remote endpoints or mail delivery.
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { zipSync, strToU8 } from 'fflate'
import sharp from 'sharp'
import { submit } from '../src/lib/server/submit'
import { validFile } from '../src/lib/server/files'
import { notify, message } from '../src/lib/server/notifications'
import { attachment, limit } from '../src/lib/leads'
const sql = new PGlite()
const query = async (q, params = []) => (await sql.query(q, params)).rows
const one = async (...args) => (await query(...args))[0]
try {
  await sql.exec(`create role anon;create role authenticated;create role service_role bypassrls;
create schema auth;create table auth.users(id uuid primary key);
create schema storage;create table storage.objects(bucket_id text);create table storage.buckets(id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);`)
  await sql.exec(readFileSync('supabase/migrations/202612180001_leads.sql', 'utf8'))
  for (const role of ['anon', 'authenticated']) {
    await sql.exec('set role ' + role)
    await assert.rejects(query('select * from enquiries'), /permission denied/)
    await assert.rejects(query("select public.lead_limit('key',1)"), /permission denied/)
    await sql.exec('reset role')
  }
  assert.equal((await one('select public from storage.buckets')).public, false)
  process.env.SITE_URL = 'http://localhost:3000'
  process.env.LEAD_SECRET = randomUUID()
  process.env.TURNSTILE_SECRET_KEY = 'local-test'
  process.env.RESEND_API_KEY = 'local-fixture'
  process.env.ENQUIRY_FROM = 'onboarding@resend.dev'
  process.env.ENQUIRY_TO = 'company@example.com'
  process.env.ENABLE_CLIENT_ACKNOWLEDGEMENTS = 'false'
  const mail = []
  let reject = true
  global.fetch = async (url, options) => {
    if (String(url) === 'https://api.resend.com/emails') {
      mail.push(JSON.parse(options.body))
      return reject
        ? Response.json(
            { name: 'validation_error', message: 'Local failure', statusCode: 403 },
            { status: 403 },
          )
        : Response.json({ id: randomUUID() })
    }
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    return Response.json({
      success: options.body.get('response') === 'test',
      action: 'enquiry',
      hostname: 'localhost',
    })
  }
  const files = new Map()
  const client = {
    storage: {
      from: () => ({
        createSignedUploadUrl: async (path) => ({ data: { signedUrl: path } }),
        download: async (path) => ({ data: files.get(path) }),
        upload: async (path, data) => {
          files.set(path, data)
          return {}
        },
        remove: async (paths) => {
          for (const path of paths) files.delete(path)
        },
      }),
    },
    rpc: async (name, v) => {
      if (name === 'claim_mail')
        return { data: await query('select * from claim_mail($1)', [v.lead]) }
      const params =
        name === 'lead_limit'
          ? [v.k, v.maximum]
          : [v.payload, v.request_id, v.digest_key, v.object_path]
      return {
        data: (
          await one(
            'select ' + name + '(' + params.map((_, i) => '$' + (i + 1)).join(',') + ') as result',
            params,
          )
        ).result,
      }
    },
    from: (table) => ({
      select: () =>
        table === 'lead_notifications'
          ? {
              eq: (_, id) => ({
                eq: (_, audience) => ({
                  single: async () => ({
                    data: await one(
                      'select * from lead_notifications where enquiry_id=$1 and audience=$2',
                      [id, audience],
                    ),
                  }),
                }),
              }),
            }
          : {
              eq: (_, id) => ({
                single: async () => ({
                  data: await one('select * from enquiries where id=$1', [id]),
                }),
              }),
            },
      update: (v) => {
        assert.equal(table, 'lead_notifications')
        if (v.state === 'sending') {
          const keys = []
          const filters = {
            eq: (k, value) => {
              keys.push(value)
              return filters
            },
            select: async () => ({
              data: await query(
                'update lead_notifications set state=$1,attempts=$2,last_attempt=$3 where enquiry_id=$4 and audience=$5 and attempts=$6 and state=$7 returning *',
                [v.state, v.attempts, v.last_attempt, ...keys],
              ),
            }),
          }
          return filters
        }
        const args = [v.state]
        const eq = (_, a) => {
          args.push(a)
          return args.length === 4
            ? query(
                'update lead_notifications set state=$1 where enquiry_id=$2 and audience=$3 and attempts=$4',
                args,
              )
            : { eq }
        }
        return { eq }
      },
      insert: (v) =>
        query('insert into lead_activity(enquiry_id,event) values ($1,$2)', [
          v.enquiry_id,
          v.event,
        ]),
    }),
  }
  const brief = {
    services: ['Web Development', 'Cloud & DevOps'],
    budget: 'Undecided',
    timeline: 'Flexible',
    name: 'Test',
    company: 'Example',
    email: 'test@example.com',
    description: 'Test project <script>',
    consent: true,
    website: '',
  }
  const data = { brief, submission: randomUUID(), token: 'test' }
  const post = (input) =>
    submit(
      new Request('http://localhost/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }),
      () => client,
      notify,
    )
  for (const bad of [
    { consent: false },
    { website: 'bot' },
    { timeline: '2000-01-01' },
    { timeline: '2028-02-31' },
    { email: 'bad' },
    { services: [] },
  ]) {
    assert.equal((await post({ ...data, brief: { ...brief, ...bad } })).status, 400)
  }
  assert.equal((await post({ ...data, token: 'wrong' })).status, 403)
  const first = await post(data)
  assert.equal(first.status, 201)
  const ref = (await first.json()).reference
  assert.match(ref, /^CC-[A-F0-9]{32}$/)
  for (const id of [data.submission, randomUUID()]) {
    const r = await post({ ...data, submission: id })
    assert.equal(r.status, 200)
    assert.equal((await r.json()).reference, ref)
  }
  const [lead] = await query('select * from enquiries')
  assert.equal(lead.status, 'New')
  assert.equal((await query('select * from enquiries')).length, 1)
  assert.equal((await query("select * from lead_notifications where state='failed'")).length, 1)
  assert.ok(!message(lead, true).html.includes('<script>'))
  assert.ok(message(lead, false).html.includes(ref))
  assert.equal(mail.length, 1)
  assert.equal(mail[0].from, 'onboarding@resend.dev')
  assert.deepEqual(mail[0].to, ['company@example.com'])
  assert.equal(mail[0].reply_to, brief.email)
  assert.ok(mail[0].html.includes(ref))
  assert.ok(mail[0].text.includes(brief.email))
  reject = false
  process.env.ENABLE_CLIENT_ACKNOWLEDGEMENTS = 'true'
  await Promise.all([notify(client, lead.id), notify(client, lead.id)])
  await notify(client, lead.id)
  assert.equal(mail.length, 2)
  assert.equal(
    (
      await query(
        "select * from lead_notifications where audience='founders' and attempts=2 and state='accepted'",
      )
    ).length,
    1,
  )
  assert.equal(
    (
      await query(
        "select * from lead_notifications where audience='client' and attempts=0 and state='pending'",
      )
    ).length,
    1,
  )
  process.env.ENQUIRY_FROM = 'Cloud Core <hello@example.com>'
  process.env.ENABLE_CLIENT_ACKNOWLEDGEMENTS = 'false'
  await notify(client, lead.id)
  assert.equal(mail.length, 2)
  process.env.ENABLE_CLIENT_ACKNOWLEDGEMENTS = 'true'
  await notify(client, lead.id)
  assert.equal(mail.length, 3)
  assert.deepEqual(mail[2].to, [brief.email])
  assert.equal(mail[2].from, process.env.ENQUIRY_FROM)
  console.log(
    'PASS: company only, failure isolation, concurrent retry, paused client job, verified sender opt-in (local fixtures)',
  )
  const actor = randomUUID()
  await query('insert into auth.users values ($1)', [actor])
  await query("insert into founder_profiles values ($1,'Test founder',true)", [actor])
  const edit = () =>
    one("select edit_lead($1,$2,0,'Contacted',$2,'2030-01-01','Called') ok", [lead.id, actor])
  assert.ok((await edit()).ok)
  assert.ok(!(await edit()).ok)
  assert.equal((await query('select * from lead_notes')).length, 1)
  assert.equal(
    (await query("select * from lead_activity where event like '%Contacted%'")).length,
    1,
  )
  for (const ext of ['png', 'jpg', 'pdf', 'docx']) {
    assert.equal(await validFile(Buffer.from('bad'), { size: 3, ext }), false)
  }
  assert.equal(attachment.safeParse({ size: limit + 1, ext: 'pdf' }).success, false)
  assert.equal(attachment.safeParse({ size: 2, ext: 'exe' }).success, false)
  const docx = Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8('wordprocessingml.document.main+xml'),
      'word/document.xml': strToU8('<w:document></w:document>'),
    }),
  )
  assert.ok(await validFile(docx, { size: docx.length, ext: 'docx' }))
  const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: 'blue' } })
    .png()
    .toBuffer()
  assert.ok(!(await validFile(png, { size: png.length, ext: 'jpg' })))
  const request = { ...data, submission: randomUUID(), file: { size: png.length, ext: 'png' } }
  const stage = await post(request)
  assert.equal(stage.status, 202)
  const { ticket } = await stage.json()
  files.set(ticket.path, new Blob([png], { type: 'image/png' }))
  assert.equal((await post({ ...request, ticket: { ...ticket, path: 'wrong' } })).status, 403)
  assert.equal((await post({ ...request, ticket })).status, 201)
  assert.ok(
    files.has(
      (await one('select attachment from enquiries where attachment is not null')).attachment,
    ),
  )
  assert.equal((await post(data)).status, 200)
  assert.equal((await post(data)).status, 429)
  console.log(
    'PASS: migration, access boundaries, lead creation, spam, duplicates, failed mail and retry, notes, concurrent edits, private file validation, tamper check and limits',
  )
} finally {
  await sql.close()
}
