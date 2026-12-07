import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

const mockUser = {
  id: 1,
  name: 'Raka Pratama',
  email: 'raka@example.com',
  provider: 'local',
  hasPassword: true,
  isApproved: true,
  emailVerifiedAt: null,
}

const mockInvitations = [
  {
    id: 10,
    title: 'Pernikahan Raka & Nadya',
    slug: 'raka-nadya',
    groomName: 'Raka',
    brideName: 'Nadya',
    isPublished: true,
    package: 'premium',
    guestCount: 45,
    confirmedGuestCount: 20,
    wishesCount: 12,
    views: 340,
    templateDesign: { slug: 'jawa-truntum', name: 'Jawa Truntum' },
  },
  {
    id: 11,
    title: 'Draft Tanpa Foto',
    slug: 'draft-tanpa-foto',
    groomName: 'Dimas',
    brideName: 'Ayu',
    isPublished: false,
    paymentStatus: 'unpaid',
    package: 'basic',
    guestCount: 0,
    templateDesign: { slug: 'unknown-slug-without-local-image', name: 'Custom' },
  },
]

async function mockCommonApi(page) {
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
}

test.describe('SAT-105: Dashboard, Invitations & Settings QA (Desktop 1280x800 & Mobile 390x844)', () => {
  for (const vp of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`[${vp.name}] /dashboard (0 invitations -> draft -> active) renders with 0 errors, valid images & no overflow`, async ({
      page,
    }) => {
      const consoleErrors = []
      const pageErrors = []
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text())
      })
      page.on('pageerror', (e) => pageErrors.push(e.message))

      await page.setViewportSize({ width: vp.width, height: vp.height })
      await mockCommonApi(page)

      // First: 0 invitations empty state
      await page.route('**/api/invitation', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
      )
      await page.route('**/api/dashboard/stats', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ total_invitations: 0, total_guests: 0, total_messages_received: 0, rsvp_breakdown: { attending: 0 } }),
        }),
      )

      await page.goto(`${BASE}/dashboard`)
      await expect(page.locator('text=Belum ada undangan dibuat')).toBeVisible({ timeout: 10000 })
      await expect(page.locator('text=Buat Undangan Pertama')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

      // Next: populated dashboard (active + draft)
      await page.route('**/api/invitation', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockInvitations) }),
      )
      await page.route('**/api/dashboard/stats', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ total_invitations: 2, total_guests: 45, total_messages_received: 12, rsvp_breakdown: { attending: 20 } }),
        }),
      )

      await page.reload()
      await expect(page.getByRole('heading', { name: 'Pernikahan Raka & Nadya' })).toBeVisible({ timeout: 10000 })
      await expect(page.getByRole('heading', { name: 'Draft Tanpa Foto' })).toBeVisible()
      await expect(page.locator('a:has-text("Aktifkan")')).toBeVisible()

      const imgWidths = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'))
        await Promise.all(
          imgs.map(
            (img) =>
              img.complete ||
              new Promise((r) => {
                img.addEventListener('load', r, { once: true })
                img.addEventListener('error', r, { once: true })
              }),
          ),
        )
        return imgs.map((i) => ({ src: i.getAttribute('src'), w: i.naturalWidth }))
      })
      for (const img of imgWidths) {
        expect(img.w, `Broken thumbnail on dashboard: ${img.src}`).toBeGreaterThan(0)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })

    test(`[${vp.name}] /invitations & /settings work with 0 errors and no overflow`, async ({ page }) => {
      const consoleErrors = []
      const pageErrors = []
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text())
      })
      page.on('pageerror', (e) => pageErrors.push(e.message))

      await page.setViewportSize({ width: vp.width, height: vp.height })
      await mockCommonApi(page)
      await page.route('**/api/invitation', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockInvitations) }),
      )

      await page.goto(`${BASE}/invitations`)
      await expect(page.locator('text=Pernikahan Raka & Nadya >> visible=true').first()).toBeVisible({ timeout: 10000 })
      await page.locator('button:has-text("Draft")').click()
      await expect(page.locator('text=Draft Tanpa Foto >> visible=true').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

      await page.goto(`${BASE}/settings`)
      await expect(page.getByRole('heading', { name: 'Pengaturan Akun' })).toBeVisible({ timeout: 10000 })
      await expect(page.locator('input[placeholder="Nama lengkap kamu"]')).toHaveValue('Raka Pratama')
      await expect(page.locator('input[placeholder="Masukkan password saat ini"]')).toBeVisible()
      await expect(page.locator('a[href="https://wa.me/6281284488383"]')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)

      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }
})
