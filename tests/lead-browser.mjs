import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
const root = 'http://127.0.0.1:3178'
const actor = { id: randomUUID(), name: 'Local test', active: true }
const lead = {
  id: randomUUID(),
  name: 'Test contact',
  email: 'test@example.com',
  company: 'Example',
  reference: 'CC-' + randomUUID(),
  status: 'New',
  services: ['Web Development'],
  description: 'Local verification',
  created_at: new Date().toISOString(),
  budget: 'Flexible',
  timeline: 'Flexible',
  revision: 0,
  lead_notes: [],
  lead_activity: [],
  lead_notifications: [
    { audience: 'founders', state: 'accepted', attempts: 1 },
    { audience: 'client', state: 'pending', attempts: 0 },
  ],
}
const token = randomUUID()
const fixture = createServer((req, res) => {
  const path = new URL(req.url, root).pathname
  res.setHeader('Content-Type', 'application/json')
  if (path === '/auth/v1/user' && req.headers.authorization === 'Bearer ' + token)
    return res.end(JSON.stringify({ id: actor.id, email: 'founder@example.com' }))
  if (path === '/rest/v1/founder_profiles')
    return res.end(JSON.stringify(actor.active ? [actor] : []))
  if (path === '/rest/v1/enquiries') {
    res.setHeader('Content-Range', '0-0/1')
    return res.end(JSON.stringify([lead]))
  }
  res.statusCode = 401
  res.end('{}')
})
fixture.listen(0, '127.0.0.1')
await once(fixture, 'listening')
const env = {
  ...process.env,
  SITE_URL: root,
  SUPABASE_URL: 'http://127.0.0.1:' + fixture.address().port,
  SUPABASE_SECRET_KEY: randomUUID(),
  SUPABASE_PUBLISHABLE_KEY: randomUUID(),
  RESEND_API_KEY: '',
  ENABLE_CLIENT_ACKNOWLEDGEMENTS: 'false',
  ENQUIRY_FROM: 'onboarding@resend.dev',
  TURNSTILE_SECRET_KEY: '',
}
const proc = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '3178'],
  { stdio: 'inherit', env },
)
let browser
try {
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => setTimeout(r, 500))
    if (proc.exitCode !== null) throw Error('Local preview failed')
    if (await fetch(root).catch(() => null)) break
  }
  browser = await chromium.launch({ channel: 'msedge' })
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  p.setDefaultTimeout(40000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const post = async (action, origin = root) =>
    p.request.post(root + '/api/admin', {
      data: { action, id: lead.id },
      headers: { Origin: origin },
      maxRetries: 2,
    })
  for (const a of ['list', 'detail', 'export', 'download', 'update', 'retry'])
    assert.equal((await post(a)).status(), 401)
  assert.equal((await post('list', 'https://example.org')).status(), 403)
  assert.equal((await p.request.post(root + '/api/enquiry', { data: {} })).status(), 400)
  const widths = [320, 375, 390, 430, 768, 1440]
  async function fit() {
    await p.evaluate(() => document.fonts.ready)
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
      p.url() + ' ' + p.viewportSize().width,
    )
  }
  for (const width of widths) {
    await p.setViewportSize({ width, height: 900 })
    await p.goto(root + '/admin')
    await p.locator('input[type=password]').waitFor()
    await fit()
    await p.goto(root + '/contact')
    const next = p.getByRole('button', { name: 'Continue' })
    await next.click()
    await p.locator('#brief-error:not(:empty)').waitFor()
    await p.locator('fieldset input').first().check()
    await p.locator('fieldset input').last().check()
    await fit()
    await next.click()
    await p.locator('[name=budget]').fill('Undecided')
    await p.locator('.timeline button').first().click()
    await p.waitForSelector('.calendar button:focus')
    await fit()
    await p.keyboard.press('ArrowRight')
    await p.waitForSelector('.calendar button[tabindex="0"]:focus')
    await p.keyboard.press('Enter')
    await p.waitForSelector('.calendar', { state: 'hidden' })
    await p.locator('.timeline>button').last().click()
    await next.click()
    await p.locator('textarea').fill('A local test enquiry')
    const upload = p.locator('input[type=file]')
    await upload.setInputFiles({
      name: 'bad.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('no'),
    })
    await p.locator('#brief-error:not(:empty)').waitFor()
    await upload.setInputFiles({
      name: 'document.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('browser navigation only'),
    })
    await p.getByText('Remove', { exact: true }).waitFor()
    await fit()
    await next.click()
    await p.locator('input[type=email]').waitFor()
    await fit()
    await p.getByRole('button', { name: 'Back', exact: true }).click()
    await p.getByText('Remove', { exact: true }).click()
    await next.click()
    await p.locator('input[type=email]').waitFor()
    assert.equal(await p.getByText('Send enquiry').isDisabled(), true)
    console.log('Form and login', width)
  }
  await p.context().addCookies([{ name: 'cc-founder', value: token, url: root, httpOnly: true }])
  actor.active = false
  assert.equal((await post('detail')).status(), 401)
  actor.active = true
  await p.goto(root + '/admin')
  await p.locator('.leadRow').first().waitFor()
  for (const width of widths) {
    await p.setViewportSize({ width, height: 900 })
    await fit()
  }
  await p.locator('.leadRow').first().click()
  await p.locator('.leadGrid').waitFor()
  await p.getByText(/client .*paused/).waitFor()
  assert.equal(await p.getByText('Retry pending or failed emails').count(), 0)
  lead.lead_notifications[0].state = 'failed'
  await p.getByText('← Enquiries').click()
  await p.locator('.leadRow').first().click()
  await p.getByText('Retry pending or failed emails').waitFor()
  for (const width of widths) {
    await p.setViewportSize({ width, height: 900 })
    await fit()
  }
  const csv = await p.request.post(root + '/api/admin', {
    data: { action: 'export', page: 0, owner: '', status: '', query: '' },
    headers: { Origin: root },
  })
  assert.match(await csv.text(), /Test contact/)
  assert.deepEqual(errors, [])
  console.log(
    'PASS: anonymous and inactive founder denied, origin guards, local dashboard, CSV and mobile flows',
  )
} finally {
  await browser?.close()
  proc.kill()
  fixture.close()
}
