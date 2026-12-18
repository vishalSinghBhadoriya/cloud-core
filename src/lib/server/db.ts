import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { createHmac } from 'node:crypto'
export function env(key: string) {
  const value = process.env[key]?.trim()
  if (!value) throw Error('Missing setting')
  return value
}
export const db = (key = 'SUPABASE_SECRET_KEY') =>
  createClient(env('SUPABASE_URL'), env(key), {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  })
export type DB = ReturnType<typeof db>
export function mac(s: string) {
  return createHmac('sha256', env('LEAD_SECRET')).update(s).digest('hex')
}
export async function allowed(client: DB, subject: string, n: number) {
  const { data, error } = await client.rpc('lead_limit', { k: mac(subject), maximum: n })
  if (error) throw Error('Limit unavailable')
  return data === true
}
export function ip(req: Request) {
  const header = process.env.TRUSTED_IP_HEADER
  return (header && req.headers.get(header)?.trim().slice(0, 128)) || 'shared'
}
export function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store' } })
}
export const fail = (status: number) => json({ error: true }, status)
export async function body(req: Request) {
  if (req.headers.get('content-type')?.split(';')[0] !== 'application/json' || !req.body)
    return null
  const reader = req.body.getReader(),
    decoder = new TextDecoder()
  let bytes = 0,
    s = ''
  while (true) {
    const chunk = await reader.read()
    if (chunk.done) break
    bytes += chunk.value.length
    if (bytes > 32000) {
      await reader.cancel()
      return null
    }
    s += decoder.decode(chunk.value, { stream: true })
  }
  try {
    return JSON.parse(s + decoder.decode())
  } catch {
    return null
  }
}
