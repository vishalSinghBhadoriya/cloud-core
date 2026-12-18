import { createClient } from '@supabase/supabase-js'
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
})
const bucket = db.storage.from('lead-briefs')
const cutoff = Date.now() - 86400000
let count = 0
for (const prefix of ['incoming', 'verified']) {
  const paths = []
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await bucket.list(prefix, {
      limit: 100,
      offset,
      sortBy: { column: 'name', order: 'asc' },
    })
    if (error) throw Error('Could not list documents')
    for (const item of data)
      if (item.id && Date.parse(item.created_at) < cutoff) paths.push(prefix + '/' + item.name)
    if (data.length < 100) break
  }
  for (const path of paths) {
    if (prefix === 'verified') {
      const { data, error } = await db
        .from('enquiries')
        .select('id')
        .eq('attachment', path)
        .maybeSingle()
      if (error) throw Error('Reference check failed')
      if (data) continue
    }
    count++
    if (process.argv.includes('--apply')) {
      const { error } = await bucket.remove([path])
      if (error) throw Error('Storage removal failed')
    }
  }
}
console.log(process.argv.includes('--apply') ? 'Removed' : 'Eligible for removal', count)
