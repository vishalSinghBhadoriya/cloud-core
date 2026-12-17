import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
      deviceScaleFactor: width > 900 ? 0.65 : 1,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('http://127.0.0.1:' + (Number(process.env.QA_PORT) || 3123) + '/', { timeout: 90000 })
    await page.evaluate(() => document.fonts.ready)
    if (width !== 320)
      for (const name of ['manifesto', 'expertise', 'ecosystem', 'principles', 'enquiry', 'foot']) {
        const el = page.locator('.' + name)
        await el.scrollIntoViewIfNeeded()
        await page.waitForTimeout(200)
        await el.screenshot({ path: '.qa-' + name + width + '.png' })
      }
    const tabs = page.getByRole('tab')
    await tabs.first().focus()
    await page.keyboard.press('ArrowDown')
    assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true')
    for (let i = 0; i < 8; i++) {
      await tabs.nth(i).click()
      assert.equal(await page.getByRole('tabpanel').count(), 1)
      assert.equal(await page.getByRole('tabpanel').getAttribute('id'), 'detail-' + i)
    }
    for (const summary of await page.locator('.layer summary').all()) await summary.click()
    await page.locator('.stageControl a').nth(3).click()
    await page.waitForTimeout(600)
    console.log(width, 'phase', await page.locator('.stageControl p').innerText())
    await page.screenshot({ path: '.qa-process' + width + '.png' })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
