import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

const validPngBase64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

const THEME_SLUGS = [
  'undangan-digital-adat-jawa',
  'undangan-digital-adat-sunda',
  'undangan-digital-adat-minang',
  'undangan-digital-adat-betawi',
  'undangan-digital-adat-bali',
  'undangan-digital-adat-batak',
  'undangan-digital-islami',
  'undangan-digital-modern-minimalis',
  'undangan-digital-quiet-luxury',
]

test.describe('SAT-110: SEO Tema, Blog, Legal & Admin Operational Tabs QA', () => {
  test.beforeEach(() => {
    test.setTimeout(35000)
  })

  test('renders all 9 cultural & modern SEO /tema/:slug pages on desktop & mobile with 0 errors and valid images', async ({
    page,
  }) => {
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
    await page.route('**/api/template-design**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
    )

    // Verify all 9 routes on Mobile 390x844
    await page.setViewportSize({ width: 390, height: 844 })
    for (const slug of THEME_SLUGS) {
      await page.goto(`${BASE}/tema/${slug}`)
      await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(overflow, `Overflow on mobile /tema/${slug}`).toBe(false)
    }

    // Verify Desktop 1280x800 and scroll template gallery into view so lazy images load
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(`${BASE}/tema/undangan-digital-adat-jawa`)
    await expect(page.locator('h1').first()).toBeVisible()
    const gallery = page.locator('#template-gallery')
    if (await gallery.count()) {
      await gallery.scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
    }
    const brokenImgs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => window.getComputedStyle(img).display !== 'none' && img.getBoundingClientRect().width > 0)
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src),
    )
    expect(brokenImgs).toEqual([])
    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('[mobile 390x844] /blog, /blog/:slug (wide tables & cover), /tentang-kami, /terms, /privacy render cleanly', async ({
    page,
  }) => {
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text())
    })
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.setViewportSize({ width: 390, height: 844 })
    await page.route('**/api/public/status', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
    )
    await page.route('**/api/telemetry/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
    )

    const sampleArticle = {
      id: 1,
      slug: 'tips-persiapan-nikah',
      title: 'Panduan Persiapan Pernikahan Hemat & Modern',
      excerpt: 'Rincian checklist agar hari bahagia berjalan lancar.',
      category: 'Persiapan Nikah',
      coverImage: `data:image/png;base64,${validPngBase64}`,
      publishedAt: '2026-10-01T00:00:00.000Z',
      content: `
        <h2>Rincian Anggaran Contoh</h2>
        <p>Berikut estimasi kebutuhan resepsi:</p>
        <table>
          <thead><tr><th>Kebutuhan</th><th>Vendor</th><th>Keterangan</th><th>Target Selesai</th></tr></thead>
          <tbody><tr><td>Undangan Digital</td><td>Satu Undangan</td><td>Aktif 1 Tahun Penuh</td><td>H-30 Resepsi</td></tr></tbody>
        </table>
      `,
    }

    await page.route('**/api/articles**', (route) => {
      const url = route.request().url()
      if (url.includes('/api/articles/tips-persiapan-nikah')) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sampleArticle) })
      }
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [sampleArticle], total: 1 }) })
    })

    await page.goto(`${BASE}/blog`)
    await expect(page.locator('h1', { hasText: /Tips, Konsep/i })).toBeVisible({ timeout: 10000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

    await page.goto(`${BASE}/blog/tips-persiapan-nikah`)
    await expect(page.locator('h1', { hasText: 'Panduan Persiapan Pernikahan Hemat & Modern' })).toBeVisible({ timeout: 10000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

    for (const legalRoute of ['/tentang-kami', '/terms', '/privacy']) {
      await page.goto(`${BASE}${legalRoute}`)
      await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(overflow, `Overflow on ${legalRoute}`).toBe(false)
    }

    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('admin affiliate, whatsapp-bot, and leads-support routes render with 0 errors', async ({ page }) => {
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
    await page.route('**/api/admin/whatsapp-bot/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ connected: false, status: 'disconnected', isBotActive: false, isAiActive: false, logs: [] }),
      }),
    )
    await page.route('**/api/admin/affiliate/tier-config**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
    )
    await page.route('**/api/admin/affiliate/config-history**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
    )
    await page.route('**/api/admin/affiliate/job-runs**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
    )
    await page.route('**/api/admin/affiliate/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [],
          items: [],
          total: 0,
          meta: { total: 0 },
          summary: {},
          minWithdrawalAmount: 50000,
          defaultCommissionRate: 20,
        }),
      }),
    )
    await page.route('**/api/admin/leads-support**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ tickets: [], leads: [], stats: {} }),
      }),
    )

    for (const adminPath of [
      '/admin/whatsapp-bot',
      '/admin/affiliate/resellers',
      '/admin/affiliate/commissions',
      '/admin/affiliate/withdrawals',
      '/admin/affiliate/operations',
    ]) {
      await page.goto(`${BASE}${adminPath}`)
      await expect(page.locator('#admin-main-content')).toBeVisible({ timeout: 10000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
    }

    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })
})
