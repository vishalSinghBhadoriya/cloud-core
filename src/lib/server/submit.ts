import 'server-only'
import { randomUUID, createHash } from 'node:crypto'
import { z } from 'zod'
import { schema } from '../schema'
import { attachment, types } from '../leads'
import { allowed, body, db, env, fail, ip, json, mac } from './db'
import { validFile } from './files'
import { notify } from './notifications'
const requestSchema = z.object({
  brief: schema,
  submission: z.uuid(),
  file: attachment.optional(),
  token: z.string().max(2048).optional(),
  ticket: z
    .object({
      path: z.string().max(100),
      expires: z.number().int(),
      signature: z.string().length(64),
    })
    .optional(),
})
async function verify(token: string) {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: env('TURNSTILE_SECRET_KEY'), response: token }),
    signal: AbortSignal.timeout(7000),
  })
  if (!response.ok) throw Error('Verification offline')
  const result = await response.json()
  return (
    result.success === true &&
    result.hostname === new URL(env('SITE_URL')).hostname &&
    result.action === 'enquiry'
  )
}
export async function submit(req: Request, connect = db, send = notify) {
  try {
    const parsed = requestSchema.safeParse(await body(req))
    if (!parsed.success) return fail(400)
    const { brief, file, submission, ticket, token } = parsed.data
    if (!ticket && !token) return fail(400)
    const client = connect()
    if (!(await allowed(client, 'ip:' + ip(req), 20))) return fail(429)
    const storage = client.storage.from('lead-briefs')
    const sign = (path: string, expires: number) =>
      mac(JSON.stringify([submission, brief, file, path, expires]))
    let object: string | null = null
    let hash = ''
    if (ticket) {
      const { path, expires, signature } = ticket
      if (!file || expires < Date.now() || sign(path, expires) !== signature) return fail(403)
      const { data, error } = await storage.download(path)
      if (error || !data) return fail(422)
      const buf = Buffer.from(await data.arrayBuffer())
      if (data.type.split(';')[0] !== types[file.ext] || !(await validFile(buf, file))) {
        await storage.remove([path])
        return fail(422)
      }
      hash = createHash('sha256').update(buf).digest('hex')
      // Only validated bytes enter the final namespace. The upload ticket cannot overwrite them.
      object = 'verified/' + randomUUID() + '.' + file.ext
      const result = await storage.upload(object, buf, {
        contentType: types[file.ext],
        upsert: false,
      })
      if (result.error) return fail(503)
    } else {
      if (!token || !(await verify(token))) return fail(403)
      if (!(await allowed(client, 'email:' + brief.email.toLowerCase(), 5))) return fail(429)
      if (file) {
        const path = 'incoming/' + randomUUID() + '.' + file.ext
        const { data, error } = await storage.createSignedUploadUrl(path, { upsert: false })
        if (error || !data) return fail(503)
        const expires = Date.now() + 10 * 60000
        return json(
          { upload: data.signedUrl, ticket: { path, expires, signature: sign(path, expires) } },
          202,
        )
      }
    }
    const fingerprint = mac(
      JSON.stringify([
        brief.email.toLowerCase(),
        brief.name,
        brief.company,
        brief.phone || '',
        brief.budget,
        brief.timeline,
        [...brief.services].sort(),
        brief.description,
        hash,
      ]),
    )
    const { data, error } = await client.rpc('create_lead', {
      payload: brief,
      request_id: submission,
      digest_key: fingerprint,
      object_path: object,
    })
    if (error || !data?.reference) return fail(503)
    if (object && !data.created) await storage.remove([object]).catch(() => {})
    if (ticket) await storage.remove([ticket.path]).catch(() => {})
    if (data.created) await send(client, data.id).catch(() => {})
    return json({ reference: data.reference }, data.created ? 201 : 200)
  } catch {
    return fail(503)
  }
}
