import 'server-only'
import { z } from 'zod'
import { Resend } from 'resend'
import { env, type DB } from './db'
import type { Lead } from '../leads'
function escape(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
export function message(lead: Lead, founders: boolean) {
  const title = founders ? 'New project enquiry' : 'We received your enquiry'
  const intro = founders
    ? lead.name + ' from ' + lead.company + ' is interested in ' + lead.services.join(', ') + '.'
    : 'Thank you for contacting Cloud Core. Keep the reference below for any follow-up.'
  const lines = founders
    ? [
        intro,
        'Email: ' + lead.email,
        ...(lead.phone ? ['Phone: ' + lead.phone] : []),
        'Budget: ' + lead.budget,
        'Completion: ' + lead.timeline,
        lead.description,
        'Review contact details and attachments in the founder dashboard.',
      ]
    : [intro, 'Our team will review your brief and contact you using the details you provided.']
  const link = founders ? new URL('/admin', env('SITE_URL')).href : ''
  const html =
    '<div style="background:#edede6;padding:20px;font:16px/1.6 Arial;color:#111820"><div style="margin:auto;max-width:560px;background:white;padding:6%"><b style="color:#0755f5;font-size:22px">Cloud Core</b><h1 style="font-size:26px">' +
    title +
    '</h1><p style="font-family:monospace;word-break:break-all">' +
    escape(lead.reference) +
    '</p>' +
    lines.map((s) => '<p style="overflow-wrap:anywhere">' + escape(s) + '</p>').join('') +
    (link
      ? '<a style="display:inline-block;background:#0755f5;color:white;padding:12px 20px" href="' +
        escape(link) +
        '">Open dashboard</a>'
      : '') +
    '</div></div>'
  return {
    subject: title + ' · ' + lead.reference,
    html,
    text: ['Cloud Core', title, lead.reference, ...lines, link].join('\n\n'),
  }
}
const sandboxSender = 'onboarding@resend.dev'
function sender() {
  return process.env.ENQUIRY_FROM?.trim() || sandboxSender
}
function sandbox() {
  return /@resend\.dev\b/i.test(sender())
}
export function clientMailEnabled() {
  return process.env.ENABLE_CLIENT_ACKNOWLEDGEMENTS === 'true' && !sandbox()
}

// The original RPC claims both audiences. In company-only mode leave client jobs
// untouched, using the founder attempt number and state as a compare-and-swap.
async function claim(client: DB, id: string) {
  if (clientMailEnabled()) {
    const jobs = await client.rpc('claim_mail', { lead: id })
    if (jobs.error) throw Error('Queue unavailable')
    return jobs.data
  }
  const table = client.from('lead_notifications')
  const { data: job, error } = await table
    .select('state,attempts,last_attempt')
    .eq('enquiry_id', id)
    .eq('audience', 'founders')
    .single()
  if (error || !job) throw Error('Queue unavailable')
  if (
    job.state === 'accepted' ||
    (job.state === 'sending' && Date.parse(job.last_attempt) > Date.now() - 300000)
  )
    return []
  const result = await client
    .from('lead_notifications')
    .update({
      state: 'sending',
      attempts: job.attempts + 1,
      last_attempt: new Date().toISOString(),
    })
    .eq('enquiry_id', id)
    .eq('audience', 'founders')
    .eq('attempts', job.attempts)
    .eq('state', job.state)
    .select('audience,attempts')
  if (result.error) throw Error('Queue unavailable')
  return result.data
}
export async function sendNotification(lead: Lead, founders: boolean) {
  if (!founders && !clientMailEnabled()) throw Error('Client mail paused')
  const recipients = founders
    ? env('ENQUIRY_TO')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [lead.email]
  if (
    !recipients.length ||
    recipients.some((s) => !z.email().safeParse(s).success) ||
    (sandbox() && recipients.length !== 1)
  )
    throw Error('Invalid recipient configuration')
  return new Resend(env('RESEND_API_KEY')).emails.send(
    {
      from: sender(),
      to: [recipients[0]],
      ...(recipients.length > 1 ? { bcc: recipients.slice(1) } : {}),
      ...(founders ? { replyTo: lead.email } : {}),
      ...message(lead, founders),
    },
    {
      idempotencyKey: lead.id + '-' + (founders ? 'founders' : 'client'),
      signal: AbortSignal.timeout(8000),
    },
  )
}
export async function notify(client: DB, id: string) {
  const { data: lead, error } = await client.from('enquiries').select('*').eq('id', id).single()
  if (error || !lead) throw Error('Missing lead')
  const jobs = await claim(client, id)
  await Promise.all(
    jobs.map(async (job: { audience: string; attempts: number }) => {
      const founders = job.audience === 'founders'
      let provider: string | null = null
      try {
        const result = await sendNotification(lead as Lead, founders)
        if (!result.error && result.data?.id) provider = result.data.id
      } catch {
        /* No provider confirmation. The dashboard can retry this job. */
      }
      const state = provider ? 'accepted' : 'failed'
      const update = await client
        .from('lead_notifications')
        .update({ state, provider_id: provider })
        .eq('enquiry_id', id)
        .eq('audience', job.audience)
        .eq('attempts', job.attempts)
      if (update.error) throw Error('Queue update failed')
      await client.from('lead_activity').insert({
        enquiry_id: id,
        event:
          job.audience +
          ' email · ' +
          (provider ? 'accepted by Resend' : 'attempt failed or unconfirmed'),
      })
    }),
  )
}
