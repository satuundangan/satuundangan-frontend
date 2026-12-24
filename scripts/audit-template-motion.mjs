import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.env.MOTION_AUDIT_URL || 'http://127.0.0.1:5182'
const output = process.env.MOTION_AUDIT_OUTPUT || '/tmp/satuundangan-motion-audit'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ args: ['--mute-audio'] })
const reduced = process.env.MOTION_AUDIT_REDUCED === '1'
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: reduced ? 'reduce' : 'no-preference' })
await page.route('**/*', (route) => {
  const url = route.request().url()
  return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')
    ? route.continue() : route.abort()
})
const url = (key) => `${base}/tests/fixtures/motion-audit.html?template=${key}`
await page.goto(url('sunda-sabilulungan'))
await page.waitForFunction(() => window.motionAuditReady)
const allKeys = await page.evaluate(() => window.motionAuditKeys)
const requested = process.env.MOTION_AUDIT_KEYS?.split(',').filter(Boolean)
const keys = requested ? allKeys.filter((key) => requested.includes(key)) : allKeys
const report = []
for (const key of keys) {
  const errors = []
  const onError = (error) => errors.push(error.message)
  page.on('pageerror', onError)
  const result = { key, errors }
  try {
    await page.goto(url(key))
    await page.waitForFunction(() => window.motionAuditReady, null, { timeout: 15000 })
    await page.waitForTimeout(1100)
    result.profile = await page.locator('[data-invitation-motion]').first().getAttribute('data-invitation-motion')
    if (process.env.MOTION_AUDIT_SCREENSHOTS !== '0') await page.screenshot({ path: `${output}/${key}-cover.png` })
    const buttonIndex = await page.locator('button').evaluateAll((buttons) => buttons.findIndex((button) => {
      const events = Object.getOwnPropertySymbols(button).find((symbol) => String(symbol) === 'Symbol(_vei)')
      const handler = events && button[events]?.onClick?.value
      return handler && /openInvitation|openCover|openGate|enterInvitation|handleBreakSeal/i.test(String(handler))
    }))
    result.openButton = buttonIndex
    if (buttonIndex >= 0) {
      await page.locator('button').nth(buttonIndex).click({ timeout: 5000, force: true })
      await page.waitForTimeout(1200)
    }
    if (process.env.MOTION_AUDIT_SCREENSHOTS !== '0') await page.screenshot({ path: `${output}/${key}-open.png` })
    result.sections = await page.locator('[data-invitation-motion] section').count()
    await page.evaluate(() => {
      const root = document.querySelector('[data-invitation-motion]')
      const candidates = [root?.querySelector('#main-content'), root?.querySelector('.rt-scroll'), document.scrollingElement]
      const scroller = candidates.find((el) => el && el.scrollHeight > el.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(el).overflowY)) || document.scrollingElement
      scroller.scrollTo({ top: (scroller.scrollHeight - scroller.clientHeight) * 0.35, behavior: 'instant' })
    })
    await page.waitForTimeout(1100)
    if (process.env.MOTION_AUDIT_SCREENSHOTS !== '0') await page.screenshot({ path: `${output}/${key}-scroll.png` })
    // Visit actual reveal targets as well as the middle of the page.
    const targets = await page.locator('[data-section-motion]').count()
    for (let i = 0; i < Math.min(targets, 3); i++) {
      await page.locator('[data-section-motion]').nth(i).evaluate((el) => {
        el.scrollIntoView({ behavior: 'instant', block: 'center' })
      })
      await page.waitForTimeout(180)
    }
    result.scrolled = true
    result.animations = await page.evaluate(() => window.motionAuditAnimations || [])
    if (process.env.MOTION_AUDIT_LIVE === '1') {
      await page.evaluate(() => window.motionAuditUpdate())
      await page.waitForTimeout(250)
      result.liveUpdate = await page.locator('[data-invitation-motion]').first().textContent().then((text) => text.includes('Raka'))
    }
  } catch (error) {
    result.failure = error.message
  } finally {
    page.off('pageerror', onError)
    report.push(result)
    await writeFile(`${output}/report.json`, JSON.stringify(report, null, 2))
  }
  console.log(key, result.failure ? 'FAIL' : `open=${result.openButton} sections=${result.sections} errors=${errors.length}`)
}
await browser.close()
if (report.some((row) => row.failure || row.errors.length || row.profile !== row.key || row.openButton < 0 || (process.env.MOTION_AUDIT_LIVE === '1' && !row.liveUpdate) || (reduced ? row.animations?.length > 0 : !row.animations?.some((a) => a.section)))) process.exitCode = 1
