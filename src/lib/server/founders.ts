import 'server-only'
import { cookies } from 'next/headers'
import { db, type DB } from './db'
import type { Founder } from '../leads'
export const cookie = 'cc-founder'
export async function founder() {
  const token = (await cookies()).get(cookie)?.value
  if (!token) return null
  try {
    const { data, error } = await db('SUPABASE_PUBLISHABLE_KEY').auth.getUser(token)
    if (error || !data.user) return null
    return membership(db(), data.user.id)
  } catch {
    return null
  }
}
export async function membership(client: DB, id: string): Promise<Founder | null> {
  const { data, error } = await client
    .from('founder_profiles')
    .select('id,name,active')
    .eq('id', id)
    .eq('active', true)
    .maybeSingle()
  return error ? null : (data as Founder | null)
}
export function csvCell(v: unknown) {
  const text = String(v ?? '').replaceAll('"', '""')
  return '"' + (/^[\s\u0000-\u001f]*[=+@-]/.test(text) ? "'" : '') + text + '"'
}
