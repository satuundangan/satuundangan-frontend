import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'

const base = process.env.MOTION_AUDIT_URL || 'http://127.0.0.1:5182'
const keys = [
  'jawa-truntum', 'royal-gold', 'sakura-blossom', 'light-modern',
  'editorial-magazine', 'doodle-sage-love', 'elysian-parallax', 'pixel-quest',
]
const browser = await chromium.launch({ args: ['--mute-audio'] })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
await page.route('**/*', (route) => {
  const url = route.request().url()
  return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')
    ? route.continue() : route.abort()
})
const cdp = await page.context().newCDPSession(page)
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
const results = []
for (const key of keys) {
  await page.goto(`${base}/tests/fixtures/motion-audit.html?template=${key}`)
  await page.waitForFunction(() => window.motionAuditReady)
  await page.waitForTimeout(1100)
  const index = await page.locator('button').evaluateAll((buttons) => buttons.findIndex((button) => {
    const symbol = Object.getOwnPropertySymbols(button).find((item) => String(item) === 'Symbol(_vei)')
    return symbol && /openInvitation|handleBreakSeal/i.test(String(button[symbol]?.onClick?.value))
  }))
  if (index < 0) throw new Error('Opening button missing: ' + key)
  await page.locator('button').nth(index).click({ force: true })
  await page.waitForTimeout(1400)
  const metrics = await page.evaluate(async () => {
    const root = document.querySelector('[data-invitation-motion]')
    const inner = root.querySelector('#main-content, .rt-scroll, .noir-scroller')
    const scroller = inner && inner.scrollHeight > inner.clientHeight + 50 &&
      /auto|scroll/.test(getComputedStyle(inner).overflowY) ? inner : document.scrollingElement
    const longTasks = []
    const observer = typeof PerformanceObserver !== 'undefined'
      ? new PerformanceObserver((list) => longTasks.push(...list.getEntries().map((e) => e.duration)))
      : null
    try { observer?.observe({ type: 'longtask', buffered: false }) } catch { /* unsupported */ }
    const intervals = []
    let last, start
    scroller.style.scrollBehavior = 'auto'
    await new Promise((resolve) => {
      function frame(now) {
        if (start === undefined) start = now
        if (last !== undefined) intervals.push(now - last)
        last = now
        const progress = Math.min((now - start) / 2500, 1)
        scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) * progress
        if (progress < 1) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
    observer?.disconnect()
    intervals.sort((a, b) => a - b)
    return {
      frames: intervals.length,
      p95FrameMs: Math.round(intervals[Math.floor(intervals.length * 0.95)] || 0),
      longTasks: longTasks.length,
      longestTaskMs: Math.round(Math.max(0, ...longTasks)),
    }
  })
  results.push({ key, ...metrics })
}
await browser.close()
const output = process.env.MOTION_BENCHMARK_OUTPUT || '/tmp/satuundangan-motion-benchmark.json'
await writeFile(output, JSON.stringify({ environment: 'Chromium headless, 390x844, CPU 4x throttle, local assets', results }, null, 2))
console.log(output)
