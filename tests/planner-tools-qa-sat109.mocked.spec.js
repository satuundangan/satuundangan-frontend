import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

const mockUser = {
  id: 1,
  name: 'Raka Pratama',
  email: 'raka@example.com',
  isApproved: true,
  emailVerifiedAt: '2026-06-06T00:00:00.000Z',
}

test.describe('SAT-109: Wedding Planner, WO Rundown, Love Calculator & Public Tools QA', () => {
  test.beforeEach(() => {
    test.setTimeout(30000)
  })

  test('authenticated user navigates /wedding-planner -> /planner unlock gate, generates WO link, and sees helper WA link', async ({
    page,
  }) => {
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text())
    })
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.addInitScript(() => {
      localStorage.setItem('token', 'mock-jwt-token')
    })

    await page.route('**/api/public/status', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
    )
    await page.route('**/api/telemetry/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
    )
    await page.route('**/api/user/me', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockUser) }),
    )
    await page.route('**/api/wedding-planner', (route) => {
      if (route.request().method() === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ isUnlocked: false }),
        })
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      })
    })
    await page.route('**/api/wedding-planner/unlock', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          isUnlocked: true,
          instagramHandle: '@rina.septiani',
          planner: {
            budgetTotal: 80000000,
            weddingDate: '2026-12-20',
            weddingConcept: 'Adat Jawa Modern',
            estimatedGuests: 300,
            budgetItems: [{ id: 'b1', category: 'Katering', itemName: 'Buffet 300 pax', estimatedCost: 30000000, actualCost: 30000000, dpPaid: 10000000 }],
            checklists: [{ id: 'c1', timeframe: 'H-90', task: 'Fitting baju', isCompleted: false }],
            vendors: [{ id: 'v1', category: 'MUA', name: 'Studio Cantik', picName: 'Mbak Rina', phoneNumber: '08123456789' }],
            rundown: [{ id: 'r1', time: '07:00', activity: 'Persiapan Akad', location: 'Pendopo', pic: 'WO Sari' }],
          },
        }),
      }),
    )
    let shareCalled = false
    await page.route('**/api/wedding-planner/rundown-share', (route) => {
      shareCalled = true
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ rundownShareToken: 'wo-share-xyz' }),
      })
    })

    // 1. Public landing -> CTA /planner
    await page.goto(`${BASE}/wedding-planner`)
    await page.locator('a:has-text("Buka Wedding Planner Gratis")').first().click()
    await expect(page).toHaveURL(/\/planner/)

    // 2. Locked gate shows helper WA option and unlocks cleanly
    await expect(page.locator('text=Buka Akses Wedding Planner Terpadu')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('a:has-text("Chat Admin WhatsApp")')).toBeVisible()
    await page.locator('input[placeholder*="rina.septiani"]').fill('rina.septiani')
    await page.locator('button:has-text("Buka Akses Gratis Sekarang")').click()

    await expect(page.locator('text=Akses Aktif').first()).toBeVisible({ timeout: 10000 })
    const skipSetupBtn = page.locator('button:has-text("Nanti Saja")')
    if (await skipSetupBtn.isVisible().catch(() => false)) {
      await skipSetupBtn.click()
    }
    await page.locator('button:has-text("Rundown Hari H")').first().click()
    await expect(page.locator('text=Persiapan Akad').first()).toBeVisible()

    // 3. Share WO rundown generates token
    await page.locator('button:has-text("Bagikan Link WO")').click()
    await expect.poll(() => shareCalled).toBe(true)

    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  for (const vp of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`[${vp.name}] /wo-rundown/:token is friendly, incognito-accessible, and leaks zero financial data`, async ({
      page,
    }) => {
      const consoleErrors = []
      const pageErrors = []
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text())
      })
      page.on('pageerror', (e) => pageErrors.push(e.message))

      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.route('**/api/public/status', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
      )
      await page.route('**/api/telemetry/**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
      )
      await page.route('**/api/wedding-planner/public/rundown/wo-token-abc**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            weddingDate: '2026-12-20',
            weddingConcept: 'Adat Sunda Modern',
            estimatedGuests: 400,
            rundown: [
              { id: 'r1', time: '06:00', activity: 'Gladi Resik Keluarga', location: 'Aula Utama', pic: 'Koordinator Lapangan', notes: 'Pastikan mic aktif' },
            ],
            vendors: [
              { id: 'v1', category: 'Dekorasi', name: 'Bunga Melati Decor', picName: 'Pak Dedi', phoneNumber: '08199887766' },
            ],
          }),
        }),
      )

      await page.goto(`${BASE}/wo-rundown/wo-token-abc`)
      await expect(page.locator('h1', { hasText: 'Susunan Acara & Kontak Panitia Hari-H' })).toBeVisible({ timeout: 10000 })
      await expect(page.locator('text=Gladi Resik Keluarga')).toBeVisible()
      await expect(page.locator('text=Bunga Melati Decor')).toBeVisible()

      const bodyText = await page.locator('body').innerText()
      expect(bodyText).not.toMatch(/Technical Rundown/i)
      expect(bodyText).not.toMatch(/Rp\s?\d|budget|dpPaid|actualCost/i)

      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })

    test(`[${vp.name}] /tools/love-calculator, /smoke-studio, and /pantau-anak-krakatau render cleanly with 0 console errors & no overflow`, async ({
      page,
    }) => {
      const consoleErrors = []
      const pageErrors = []
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text())
      })
      page.on('pageerror', (e) => pageErrors.push(e.message))

      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.route('**/api/public/status', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
      )
      await page.route('**/api/telemetry/**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
      )
      await page.route('**/unpkg.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }))
      await page.route('**/fonts.googleapis.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/css', body: '' }))
      await page.route('**/tile.openstreetmap.org/**', (route) => route.fulfill({ status: 200, body: '' }))

      // 1. Love Calculator (warm copy + edge inputs: empty disabled, symbols + long name)
      await page.goto(`${BASE}/tools/love-calculator`)
      await expect(page.locator('h1', { hasText: /Kalkulator Kecocokan Cinta/i })).toBeVisible({ timeout: 10000 })
      const calcText = await page.locator('body').innerText()
      expect(calcText).not.toMatch(/Algoritma deterministic/i)

      const submitBtn = page.locator('button:has-text("Hitung Kecocokan Cinta Sekarang")')
      await expect(submitBtn).toBeDisabled()

      await page.locator('input[placeholder*="Rian Aditya"]').fill('Rian@@@###PanjangSekaliNamanyaDiSiniUntukUjiLayout')
      await page.locator('input[placeholder*="Putri Maharani"]').fill('Putri***&&&NamanyaJugaPanjangSekaliDiMobile')
      await expect(submitBtn).toBeEnabled()
      await submitBtn.click()
      await expect(page.locator('#name-result-section')).toBeVisible({ timeout: 5000 })
      expect(await page.locator('#name-result-section').innerText()).not.toContain('NaN')
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

      // 2. Smoke Studio
      await page.goto(`${BASE}/smoke-studio`)
      await expect(page.locator('#studio-title')).toBeVisible({ timeout: 10000 })
      const brokenSmokeImgs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img'))
          .filter((img) => window.getComputedStyle(img).display !== 'none' && img.getBoundingClientRect().width > 0)
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src),
      )
      expect(brokenSmokeImgs).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

      // 3. Pantau Anak Krakatau
      await page.goto(`${BASE}/pantau-anak-krakatau`)
      await expect(page.locator('h1', { hasText: 'Pantau Anak Krakatau' })).toBeVisible({ timeout: 10000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }
})
