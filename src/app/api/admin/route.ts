import { cookies } from 'next/headers'
import { z } from 'zod'
import { founder, membership, cookie, csvCell } from '@/lib/server/founders'
import { allowed, db, ip, json, body, fail } from '@/lib/server/db'
import { notify, clientMailEnabled } from '@/lib/server/notifications'
import { statuses } from '@/lib/leads'
const edit = z.object({
  id: z.uuid(),
  revision: z.number().int().nonnegative(),
  status: z.enum(statuses),
  owner: z.uuid().nullable(),
  due: z.iso.date().nullable(),
  note: z.string().trim().max(3000),
})
const credentials = z.object({ email: z.email().max(254), password: z.string().min(1).max(512) })
const filter = z.object({
  page: z.number().int().min(0).max(100000),
  query: z.string().trim().max(100),
  status: z.union([z.enum(statuses), z.literal('')]),
  owner: z.union([z.uuid(), z.literal(''), z.literal('none')]),
})
export async function POST(req: Request) {
  try {
    const origin = req.headers.get('origin')
    if (
      !origin ||
      origin !==
        (process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : new URL(req.url).origin)
    )
      return fail(403)
    const input = await body(req)
    if (!input) return fail(400)
    const jar = await cookies()
    if (input.action === 'logout') {
      const jwt = jar.get(cookie)?.value
      jar.delete(cookie)
      if (jwt)
        await db()
          .auth.admin.signOut(jwt, 'local')
          .catch(() => {})
      return json({})
    }
    if (input.action === 'login') {
      const login = credentials.safeParse(input)
      if (!login.success) return fail(400)
      if (!(await allowed(db(), 'login:' + ip(req), 10))) return fail(429)
      const { data, error } = await db('SUPABASE_PUBLISHABLE_KEY').auth.signInWithPassword(
        login.data,
      )
      if (error || !data.session || !(await membership(db(), data.user.id))) return fail(401)
      jar.set(cookie, data.session.access_token, {
        httpOnly: true,
        secure: origin.startsWith('https:'),
        sameSite: 'strict',
        path: '/',
        maxAge: Math.min(3600, data.session.expires_in),
      })
      return json({})
    }
    const actor = await founder()
    if (!actor) return fail(401)
    const client = db()
    if (input.action === 'list' || input.action === 'export') {
      const result = filter.safeParse(input)
      if (!result.success) return fail(400)
      const { page, query, status, owner } = result.data
      const q = query.replace(/[^\p{L}\p{N}@. +\-]/gu, ' ').trim()
      function rows(start: number, size: number) {
        let request = client
          .from('enquiries')
          .select(
            'id,created_at,reference,name,company,email,phone,services,budget,timeline,description,status,founder_id,follow_up',
            { count: 'exact' },
          )
          .order('created_at', { ascending: false })
          .order('id')
          .range(start, start + size - 1)
        if (q)
          request = request.or(
            ['name', 'email', 'company', 'reference']
              .map((k) => k + '.ilike.*' + q + '*')
              .join(','),
          )
        if (status) request = request.eq('status', status)
        if (owner)
          request =
            owner === 'none' ? request.is('founder_id', null) : request.eq('founder_id', owner)
        return request
      }
      const profiles = await client.from('founder_profiles').select('id,name,active').order('name')
      if (profiles.error) return fail(503)
      if (input.action === 'export') {
        const keys = [
          'reference',
          'created_at',
          'name',
          'company',
          'email',
          'phone',
          'services',
          'budget',
          'timeline',
          'description',
          'status',
          'founder',
          'follow_up',
        ]
        const lines = [keys.join(',')]
        for (let i = 0; ;) {
          const { data, error, count } = await rows(i, 250)
          if (error || !data) return fail(503)
          for (const row of data) {
            const values: Record<string, unknown> = {
              ...row,
              founder: profiles.data.find((f) => f.id === row.founder_id)?.name,
            }
            lines.push(keys.map((k) => csvCell(values[k])).join(','))
          }
          i += data.length
          if (!data.length || i >= (count ?? 0)) break
        }
        return new Response('\ufeff' + lines.join('\r\n'), {
          headers: {
            'Content-Type': 'text/csv;charset=utf-8',
            'Content-Disposition': 'attachment; filename="cloud-core-enquiries.csv"',
            'Cache-Control': 'private, no-store',
          },
        })
      }
      const [list, counts] = await Promise.all([
        rows(page * 20, 20),
        Promise.all(
          statuses.map((s) =>
            client.from('enquiries').select('id', { head: true, count: 'exact' }).eq('status', s),
          ),
        ),
      ])
      if (list.error || counts.some((c) => c.error)) return fail(503)
      return json({
        rows: list.data,
        total: list.count,
        counts: counts.map((c) => c.count),
        profiles: profiles.data,
      })
    }
    if (!z.uuid().safeParse(input.id).success) return fail(400)
    const id = input.id
    if (input.action === 'update') {
      const result = edit.safeParse(input)
      if (!result.success) return fail(400)
      const { revision, status, owner, due, note } = result.data
      const { data, error } = await client.rpc('edit_lead', {
        lead: id,
        expected: revision,
        actor: actor.id,
        new_status: status,
        owner_id: owner,
        due,
        note,
      })
      if (error) return fail(503)
      if (!data) return fail(409)
    } else if (input.action === 'retry') {
      await notify(client, id)
    } else if (input.action !== 'detail' && input.action !== 'download') return fail(400)
    const { data, error } = await client
      .from('enquiries')
      .select(
        'id,reference,created_at,name,email,phone,company,description,budget,services,timeline,status,follow_up,founder_id,attachment,revision,lead_notes(body,created_at,founder_id),lead_activity(event,created_at,founder_id),lead_notifications(audience,state,attempts)',
      )
      .eq('id', id)
      .order('created_at', { referencedTable: 'lead_notes', ascending: false })
      .order('created_at', { referencedTable: 'lead_activity', ascending: false })
      .maybeSingle()
    if (error) return fail(503)
    if (!data) return fail(404)
    if (input.action === 'download') {
      if (!data.attachment?.startsWith('verified/')) return fail(404)
      const signed = await client.storage.from('lead-briefs').createSignedUrl(data.attachment, 60, {
        download: data.reference + '.' + data.attachment.split('.').pop(),
      })
      if (signed.error || !signed.data) return fail(503)
      await client
        .from('lead_activity')
        .insert({ enquiry_id: id, founder_id: actor.id, event: 'Brief download link issued' })
      return json({ url: signed.data.signedUrl })
    }
    return json({
      ...data,
      clientMailEnabled: clientMailEnabled(),
      attachment: data.attachment?.split('.').pop() ?? null,
    })
  } catch {
    return fail(503)
  }
}
