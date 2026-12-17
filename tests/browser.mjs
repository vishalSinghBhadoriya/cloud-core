import { chromium } from 'playwright-core'

import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  p.setDefaultTimeout(90000)
  p.on('pageerror', (e) => console.log('ERROR', e.message.slice(0, 300)))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 180))
  })
  const root = 'http://127.0.0.1:' + (Number(process.env.QA_PORT) || 3123)
  await p.goto(root, { waitUntil: 'domcontentloaded', timeout: 190000 })
  if (process.argv[2] === 'capture') {
    await p.waitForSelector('.instrument button')
    await p.mouse.move(700, 450)
    await p.waitForSelector('canvas', { timeout: 90000 })
    await p.waitForTimeout(3600)
    await p.waitForTimeout(4000)
    await p.screenshot({ path: '.qa.png' })
    await p.locator('.instrument button').click()
    await p.waitForTimeout(1200)
    await p.screenshot({ path: '.qa-open.png' })
    assert.equal(await p.locator('.instrument button').getAttribute('aria-pressed'), 'true')
  } else {
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.reload()
    await p.waitForTimeout(1200)
    console.log(
      'reduced',
      await p.locator('canvas').count(),
      await p.evaluate(() => [
        document.fonts.check('20px "Manrope Variable"'),
        Array.from(document.images).map((i) => i.naturalWidth),
      ]),
    )
    await p.getByRole('button', { name: 'Expertise' }).press('Enter')
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('.mega').count(), 0)
    const links = await p
      .locator('a')
      .evaluateAll((as) => Array.from(new Set(as.map((a) => a.pathname))))
    for (const path of links) {
      const r = await p.request.get(root + path)
      assert.equal(r.status(), 200, path)
    }
    console.log('links', links.length)
    for (const width of [1440, 1024, 768, 430, 414, 390, 375, 360, 320]) {
      await p.setViewportSize({ width, height: 850 })
      if (width === 390) {
        await p.goto(root)
        await p.evaluate(() => document.fonts.ready)
        await p.locator('.hero img').evaluate((img) => img.decode())
        await p.screenshot({ path: '.qa-mobile.png' })
        await p.getByLabel('Open menu').click()
        await p.keyboard.press('Escape')
        assert.equal(await p.locator('dialog[open]').count(), 0)
      }
      for (const path of links) {
        await p.goto(root + path, { waitUntil: 'domcontentloaded' })
        await p.evaluate(()=>document.fonts.ready)
        const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        assert.equal(overflow, 0, width + ' ' + path)
      }
    }
    await p.goto(root + '/contact')
    const next = p.getByRole('button', { name: 'Continue' })
    await next.click()
    await p.waitForSelector('form [role=alert]:not(:empty)')
    await p.locator('fieldset input').first().check()
    await p.locator('[name=budget]').fill('Flexible')
    await p.locator('.timeline >button').last().click()
    await p.locator('.timeline >button').first().click()
    await p.waitForSelector('.calendar button:focus')
 await p.keyboard.press('ArrowRight')
 await p.waitForSelector('.calendar button[tabindex="0"]:focus')
    await p.keyboard.press('Enter')
    await p.waitForSelector('.calendar', { state: 'hidden' })
    assert.match(await p.locator('#chosen').innerText(), /[0-9]{4}/)
    await next.click()
    for (const k of ['name', 'company', 'email'])
      await p.locator('[name=' + k + ']').fill(k === 'email' ? 'test@example.com' : 'QA')
    await next.click()
    await p.locator('textarea').fill('Local development form test')
    await p.locator('[name=consent]').check()
    if (process.env.LOCAL_UNCONFIGURED_FORM !== 'true')
      throw Error('Only run the form test on a local server with no mail credentials.')
    const posted = p.waitForRequest(
      (r) => r.url().endsWith('/api/enquiry') && r.method() === 'POST',
    )
    await p.getByText('Send enquiry').click()
    const payload = (await posted).postDataJSON()
    assert.match(payload.timeline, /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/)
    await p.getByText(/not configured/).waitFor()
    console.log('form OK', await p.locator('form [role=alert]').textContent())
    for (const data of [
      {},
      { website: 'bot' },
      { ...payload, timeline: '2000-01-01' },
      { ...payload, timeline: '2027-02-31' },
    ])
      assert.equal((await p.request.post(root + '/api/enquiry', { data })).status(), 400)
    console.log('QA complete')
  }
} finally {
  await browser.close()
}
