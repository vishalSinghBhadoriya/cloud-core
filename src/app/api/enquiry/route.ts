import { schema } from '@/lib/schema'
import { Resend } from 'resend'
const requests = new Map<string, { until: number; count: number }>()
function fail(status: number) {
  return Response.json({ sent: false }, { status })
}
export async function POST(req: Request) {
  if (req.headers.get('content-type')?.split(';')[0] !== 'application/json' || !req.body)
    return fail(400)
  const now = Date.now()
  for (const [key, v] of requests) if (v.until <= now) requests.delete(key)
  const key = process.env.TRUSTED_IP_HEADER
    ? req.headers.get(process.env.TRUSTED_IP_HEADER)?.slice(0, 128) || 'shared'
    : 'shared'
  const limit = requests.get(key) || { until: now + 600000, count: 0 }
  if (++limit.count > 5 || requests.size >= 10000) return fail(429)
  requests.set(key, limit)
  try {
    const reader = req.body.getReader(),
      decoder = new TextDecoder()
    let size = 0,
      body = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > 24000) {
        await reader.cancel()
        return fail(413)
      }
      body += decoder.decode(value, { stream: true })
    }
    const result = schema.safeParse(JSON.parse(body + decoder.decode()))
    if (!result.success) return fail(400)
    const { RESEND_API_KEY, ENQUIRY_FROM, ENQUIRY_TO } = process.env
    if (!RESEND_API_KEY || !ENQUIRY_FROM || !ENQUIRY_TO) return fail(503)
    const d = result.data
    const { error, data } = await new Resend(RESEND_API_KEY).emails.send({
      from: ENQUIRY_FROM,
      to: ENQUIRY_TO,
      replyTo: d.email,
      subject: 'Cloud Core project enquiry',
      text: Object.entries(d)
        .filter(([k]) => k !== 'website' && k !== 'zone')
        .map(([k, v]) => (k === 'timeline' ? 'Expected completion' : k) + ': ' + v)
        .join('\n\n'),
    })
    return error || !data?.id ? fail(502) : Response.json({ sent: true })
  } catch (error) {
    return fail(error instanceof SyntaxError ? 400 : 502)
  }
}
