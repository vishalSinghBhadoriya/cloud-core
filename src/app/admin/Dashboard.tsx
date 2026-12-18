'use client'
import { useState, useEffect, type FormEvent } from 'react'
import { statuses, type Founder, type Detail, type Lead } from '@/lib/leads'
type List = { rows: Lead[]; total: number; counts: number[]; profiles: Founder[] }
async function call(action: string, fields: object = {}) {
  const r = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...fields }),
    cache: 'no-store',
  })
  if (r.status === 401 && action !== 'login') location.reload()
  if (!r.ok)
    throw Error(
      r.status === 409
        ? 'This enquiry changed. Reopen it before saving.'
        : r.status === 429
          ? 'Too many attempts. Try again later.'
          : r.status === 401
            ? 'Check your credentials and founder access.'
            : 'The request could not be completed. Please retry.',
    )
  if (action === 'export') {
    const url = URL.createObjectURL(await r.blob())
    const a = document.createElement('a')
    a.href = url
    a.download = 'cloud-core-enquiries.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    return
  }
  return r.json()
}
const reason = (err: unknown) => (err instanceof Error ? err.message : 'Please try again.')
export function Login() {
  const [error, set] = useState(''),
    [busy, loading] = useState(false)
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    loading(true)
    try {
      await call('login', Object.fromEntries(new FormData(e.currentTarget)))
      location.reload()
    } catch (err) {
      set(reason(err))
      loading(false)
    }
  }
  return (
    <form className="login" onSubmit={login}>
      <p className="label">Cloud Core / Founders</p>
      <h1>
        Sign in<span className="period">.</span>
      </h1>
      <label>
        Email
        <input required type="email" name="email" autoComplete="username" />
      </label>
      <label>
        Password
        <input type="password" name="password" required autoComplete="current-password" />
      </label>
      <p role="alert">{error}</p>
      <button className="btn" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
const date = (value: string) =>
  new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
export function Dashboard({ name }: { name: string }) {
  const [filter, set] = useState({ query: '', status: '', owner: '', page: 0 })
  const [list, show] = useState<List>(),
    [lead, open] = useState<Detail>(),
    [error, report] = useState(''),
    [busy, loading] = useState(false)
  useEffect(() => {
    let live = true
    call('list', filter)
      .then((data) => {
        if (live) show(data)
      })
      .catch((e) => {
        if (live) report(reason(e))
      })
    return () => {
      live = false
    }
  }, [filter])
  function owner(id: string | null) {
    return list?.profiles.find((p) => p.id === id)?.name ?? 'Unassigned'
  }
  async function run(action: string, args: object = {}) {
    if (busy) return
    loading(true)
    report('')
    try {
      const data = await call(action, args)
      if (action === 'logout') location.reload()
      else if (action === 'download') location.assign(data.url)
      else if (action !== 'export') {
        open(data)
        if (action === 'update') set({ ...filter, page: 0 })
        if (action === 'detail') window.scrollTo(0, 0)
      }
    } catch (e) {
      report(reason(e))
    } finally {
      loading(false)
    }
  }
  return (
    <>
      <div className="adminBar">
        <span className="label">Founder / {name}</span>
        <button onClick={() => run('logout')}>Sign out</button>
      </div>
      <p role="status">{busy ? 'Working…' : ''}</p>
      <p role="alert">{error}</p>
      {lead ? (
        <div>
          <button
            className="secondary"
            onClick={() => {
              open(undefined)
              report('')
            }}
            disabled={busy}
          >
            ← Enquiries
          </button>
          <h1>{lead.name}</h1>
          <p>
            {lead.reference} · {date(lead.created_at)}
          </p>
          <div className="leadGrid">
            <div>
              <h2>Client brief</h2>
              <p>{lead.company}</p>
              <a href={'mailto:' + lead.email}>{lead.email}</a>
              <p>{lead.phone}</p>
              <h3>{lead.services.join(' / ')}</h3>
              <p>
                {lead.budget} · {lead.timeline}
              </p>
              <p className="proseBrief">{lead.description}</p>
              {lead.attachment && (
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => run('download', { id: lead.id })}
                >
                  Download brief ({lead.attachment})
                </button>
              )}
              <h2>Notifications</h2>
              {lead.lead_notifications.map((n) => (
                <p key={n.audience}>
                  {n.audience} ·{' '}
                  {n.audience === 'client' && !lead.clientMailEnabled && n.state !== 'accepted'
                    ? 'paused'
                    : n.state}{' '}
                  · attempts {n.attempts}
                </p>
              ))}
              <small>
                Accepted means Resend acknowledged the request. Inbox delivery is unconfirmed.
              </small>
              {lead.lead_notifications.some(
                (n) =>
                  n.state !== 'accepted' && (n.audience === 'founders' || lead.clientMailEnabled),
              ) && (
                <div>
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={() => run('retry', { id: lead.id })}
                  >
                    Retry pending or failed emails
                  </button>
                </div>
              )}
            </div>
            <div>
              <h2>Manage lead</h2>
              <form
                key={lead.revision}
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = new FormData(e.currentTarget)
                  run('update', {
                    id: lead.id,
                    revision: lead.revision,
                    status: f.get('status'),
                    owner: f.get('owner') || null,
                    due: f.get('due') || null,
                    note: f.get('note'),
                  })
                }}
              >
                <label>
                  Status
                  <select name="status" defaultValue={lead.status}>
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Assigned founder
                  <select name="owner" defaultValue={lead.founder_id ?? ''}>
                    <option value="">Unassigned</option>
                    {list?.profiles
                      .filter((f) => f.active || f.id === lead.founder_id)
                      .map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Follow-up date
                  <input name="due" type="date" defaultValue={lead.follow_up ?? ''} />
                </label>
                <label>
                  Internal note
                  <textarea name="note" maxLength={3000} rows={3} />
                </label>
                <button className="btn" disabled={busy}>
                  Save changes
                </button>
              </form>
            </div>
            <div>
              <h2>Internal notes</h2>
              {lead.lead_notes.map((n, i) => (
                <div className="event" key={i}>
                  <small>
                    {date(n.created_at)} · {owner(n.founder_id)}
                  </small>
                  <p className="proseBrief">{n.body}</p>
                </div>
              ))}
            </div>
            <div>
              <h2>Activity</h2>
              {lead.lead_activity.map((a, i) => (
                <div className="event" key={i}>
                  <small>
                    {date(a.created_at)} · {a.founder_id ? owner(a.founder_id) : 'System'}
                  </small>
                  <p>{a.event}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <h1>
            Enquiries<span className="period">.</span>
          </h1>
          {list && (
            <div className="stats">
              {statuses.map((s, i) => (
                <button
                  key={s}
                  aria-pressed={filter.status === s}
                  onClick={() => set({ ...filter, page: 0, status: s === filter.status ? '' : s })}
                >
                  <b>{list.counts[i]}</b>
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            className="filters"
            onSubmit={(e) => {
              e.preventDefault()
              set({ ...filter, page: 0, query: String(new FormData(e.currentTarget).get('query')) })
            }}
          >
            <input
              aria-label="Search leads"
              name="query"
              maxLength={100}
              placeholder="Name, email, company or reference"
              defaultValue={filter.query}
            />
            <select
              aria-label="Filter by founder"
              value={filter.owner}
              onChange={(e) => set({ ...filter, page: 0, owner: e.target.value })}
            >
              <option value="">All founders</option>
              <option value="none">Unassigned</option>
              {list?.profiles.map((f) => (
                <option value={f.id} key={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <button className="btn">Search</button>
            <button
              type="button"
              className="secondary"
              disabled={!list || busy}
              onClick={() => run('export', filter)}
            >
              Export CSV
            </button>
          </form>
          {!list && !error && <p>Loading enquiries…</p>}
          {list && (
            <>
              <p>
                {list.total} results · {filter.status || 'All statuses'}
              </p>
              {list.rows.map((l) => (
                <button className="leadRow" key={l.id} onClick={() => run('detail', { id: l.id })}>
                  <span>
                    <b>{l.name}</b>
                    <br />
                    {l.company}
                  </span>
                  <span>{l.status}</span>
                  <span>{owner(l.founder_id)}</span>
                  <span>{l.follow_up ? 'Follow up ' + l.follow_up : date(l.created_at)}</span>
                </button>
              ))}
              <div className="adminBar">
                <button
                  disabled={!filter.page}
                  onClick={() => set({ ...filter, page: filter.page - 1 })}
                >
                  Previous
                </button>
                Page {filter.page + 1}
                <button
                  disabled={(filter.page + 1) * 20 >= list.total}
                  onClick={() => set({ ...filter, page: filter.page + 1 })}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </>
      )}
    </>
  )
}
