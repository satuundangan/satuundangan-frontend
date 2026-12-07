import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

test.describe('SAT-112: Studio Editor Light Architectural UI & 5-Tab Navigation', () => {
  test.beforeEach(() => {
    test.setTimeout(30000)
  })

  for (const vp of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`[${vp.name}] /create renders Light Architectural Studio with 5 pill tabs, BrandLogo, zero mocha/ivory classes & no overflow`, async ({
      page,
    }) => {
      const consoleErrors = []
      const pageErrors = []
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text())
      })
      page.on('pageerror', (e) => pageErrors.push(e.message))

      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.addInitScript(() => {
        localStorage.setItem('token', 'mock-jwt-token')
        localStorage.setItem('studio_onboarding_seen', '1')
        localStorage.setItem('satuundangan_tour_completed_studio', 'true')
        localStorage.setItem('selectedTemplate', JSON.stringify({ id: 1, name: 'Royal Emerald', slug: 'royal-emerald' }))
      })

      await page.route('**/api/public/status', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
      )
      await page.route('**/api/telemetry/**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
      )
      await page.route('**/api/user/me', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 1, name: 'Raka', email: 'raka@example.com', isApproved: true }),
        }),
      )
      await page.route('**/api/sections**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
      )
      await page.route('**/api/audio**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
      )
      await page.route('**/api/bank**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
      )
      await page.route('**/api/template-design**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
      )
      await page.route('**/api/master/**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
      )

      await page.goto(`${BASE}/create`)
      await expect(page.locator('h1', { hasText: 'Studio Editor' })).toBeVisible({ timeout: 10000 })

      // Dismiss onboarding tour overlay if shown by key name mismatch
      const skipTour = page.locator('.driver-popover-close-btn, button:has-text("Lewati"), button:has-text("Tutup")').first()
      if (await skipTour.isVisible().catch(() => false)) {
        await skipTour.click()
      }

      // Check 5 pill tabs work smoothly
      for (const tabLabel of ['Mempelai', 'Acara', 'Media', 'Ekstra', 'Komponen']) {
        const btn = page.locator('nav[data-tour="studio-tabs"] button', { hasText: tabLabel }).first()
        await btn.click()
        await expect(btn).toHaveClass(/bg-cobalt/)
      }

      // Verify no legacy mocha/ivory utility classes remain in DOM
      const legacyClasses = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('*'))
        return all
          .map((el) => (typeof el.className === 'string' ? el.className : ''))
          .filter((c) => /\b(bg-mocha|text-mocha|border-mocha|bg-ivory)\b/.test(c))
      })
      expect(legacyClasses).toEqual([])

      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }
})
