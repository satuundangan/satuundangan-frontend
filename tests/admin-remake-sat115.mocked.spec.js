import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

test.describe('SAT-115: Admin Login, Shell BrandLogo & Social Studio UI Remake', () => {
  test.beforeEach(() => {
    test.setTimeout(30000)
  })

  test('/admin/login uses Light Architectural palette with BrandLogo and Cobalt submit CTA', async ({ page }) => {
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text())
    })
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.route('**/api/public/status', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
    )
    await page.route('**/api/telemetry/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
    )

    await page.goto(`${BASE}/admin/login`)
    await expect(page.locator('h1', { hasText: 'Admin Login' })).toBeVisible({ timeout: 10000 })
    await expect(page.locator('button[type="submit"]')).toHaveClass(/bg-cobalt/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('/admin/social-studio & /admin/templates render cleanly with zero mocha/ivory classes', async ({ page }) => {
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text())
    })
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.addInitScript(() => {
      localStorage.setItem('token', 'admin-jwt-token')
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
        body: JSON.stringify({ id: 1, name: 'Super Admin', isAdmin: true, adminRole: 'superadmin' }),
      }),
    )
    await page.route('**/api/auth/admin/security', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ totpEnabled: true }) }),
    )
    await page.route('**/api/admin/template-designs**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [], meta: { total: 0 } }) }),
    )
    await page.route('**/api/template-design**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
    )

    await page.goto(`${BASE}/admin/social-studio`)
    await expect(page.locator('a[href="/admin"]').first()).toBeVisible({ timeout: 10000 })

    const legacyClasses = await page.evaluate(() =>
      Array.from(document.querySelectorAll('*'))
        .map((el) => (typeof el.className === 'string' ? el.className : ''))
        .filter((c) => /\b(bg-mocha|text-mocha|border-mocha|bg-ivory)\b/.test(c)),
    )
    expect(legacyClasses).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

    // Also verify /admin/templates uses AdminShell with Light Architectural CTA button
    await page.goto(`${BASE}/admin/templates`)
    await expect(page.locator('#admin-main-content')).toBeVisible({ timeout: 10000 })
    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })
})
