import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.env.MOTION_AUDIT_URL || 'http://127.0.0.1:5182'
const output = process.env.MOTION_AUDIT_OUTPUT || '/tmp/satuundangan-motion-integration'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ args: ['--mute-audio'] })
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
let currentKey = ''
const fixture = () => ({
  id: 'audit-invitation',
  title: 'Undangan Audit',
  slug: 'motion-audit-public',
  template_slug: currentKey,
  is_published: true,
  groomName: 'Farhan Fauzan',
  brideName: 'Nissa Salsabila',
  groomNickname: 'Farhan',
  brideNickname: 'Nissa',
  guestName: 'Tamu Undangan',
  dateTime: '2027-06-12T08:00:00.000Z',
  akadLocation: { dateTime: '2027-06-12T08:00:00.000Z', description: 'Bandung' },
  resepsiLocation: { dateTime: '2027-06-12T11:00:00.000Z', description: 'Bandung' },
  musicChoice: '',
})
await page.route('**/*', async (route) => {
  const url = route.request().url()
  if (url.startsWith(base + '/api/')) {
    if (url.includes('/invitation/slug/motion-audit-public') && !url.includes('/live-feed')) {
      return route.fulfill({ json: fixture() })
    }
    return route.fulfill({ json: [] })
  }
  return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')
    ? route.continue() : route.abort()
})
await page.goto(base + '/tests/fixtures/motion-audit.html')
await page.waitForFunction(() => window.motionAuditReady)
const allKeys = await page.evaluate(() => window.motionAuditKeys)
const requested = process.env.MOTION_AUDIT_KEYS?.split(',').filter(Boolean)
const keys = requested ? allKeys.filter((key) => requested.includes(key)) : allKeys
const results = []
for (const key of keys) {
  currentKey = key
  const errors = []
  const onError = (error) => errors.push(error.message)
  page.on('pageerror', onError)
  const row = { key, errors }
  try {
    await page.goto(base + '/motion-audit-public')
    await page.locator(`[data-invitation-motion="${key}"]`).waitFor({ timeout: 15000 })
    row.public = true
    await page.goto(base + '/live-preview?preview=true&templateId=' + key)
    await page.locator(`[data-invitation-motion="${key}"]`).waitFor({ timeout: 15000 })
    await page.evaluate((key) => window.postMessage({
      type: 'LIVE_PREVIEW_UPDATE',
      data: { template_slug: key, groomName: 'Raka', groomNickname: 'Raka', brideName: 'Nissa Salsabila', brideNickname: 'Nissa', selectedSections: ['hero', 'couple', 'event', 'rsvp'] },
    }, location.origin), key)
    const openButton = await page.locator('[data-invitation-motion] button').evaluateAll((buttons) => buttons.findIndex((button) => {
      const symbol = Object.getOwnPropertySymbols(button).find((item) => String(item) === 'Symbol(_vei)')
      return symbol && /openInvitation|openCover|openGate|enterInvitation|handleBreakSeal/i.test(String(button[symbol]?.onClick?.value))
    }))
    if (openButton >= 0) await page.locator('[data-invitation-motion] button').nth(openButton).click({ force: true })
    await page.waitForFunction(() => document.querySelector('[data-invitation-motion]')?.textContent.includes('Raka'), null, { timeout: 10000 })
    row.preview = true
  } catch (error) {
    row.failure = error.message
  } finally {
    page.off('pageerror', onError)
    results.push(row)
    await writeFile(output + '/report.json', JSON.stringify(results, null, 2))
  }
  console.log(key, row.failure || errors.length ? 'FAIL' : 'OK')
}
await browser.close()
if (results.some((row) => row.failure || row.errors.length || !row.public || !row.preview)) process.exitCode = 1
