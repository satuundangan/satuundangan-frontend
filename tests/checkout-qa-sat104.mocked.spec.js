import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

const mockUser = {
  id: 1,
  name: 'Raka Pratama',
  email: 'raka@example.com',
  provider: 'local',
  emailVerifiedAt: null,
}

const mockPackages = [
  {
    id: 'basic',
    label: 'Basic',
    price: 49000,
    features: { gallery: true, galleryLimit: 8, customMusic: false, watermark: true, subdomain: false },
  },
  {
    id: 'premium',
    label: 'Premium',
    price: 79000,
    features: { gallery: true, galleryLimit: 20, customMusic: true, watermark: false, subdomain: true },
  },
  {
    id: 'eksklusif',
    label: 'Eksklusif',
    price: 99000,
    features: { gallery: true, galleryLimit: 35, customMusic: true, watermark: false, subdomain: true },
  },
]

const mockDraftWithPremiumFeatures = {
  id: 77,
  slug: 'raka-nadya-pernikahan-bahagia',
  title: 'The Wedding of Raka & Nadya',
  template_slug: 'jawa-truntum',
  package: 'basic',
  subdomain: 'raka-nadya',
  isPublished: false,
  content: {
    coupleName: 'Raka & Nadya',
    galleryImages: Array(12).fill('https://cdn.example.com/photo.jpg'),
    isCustomMusic: true,
    akadLocation: { dateTime: '2026-12-20T09:00:00' },
  },
}

test.describe('SAT-104: Checkout & Payment Browser QA (Desktop 1280x800 & Mobile 390x844)', () => {
  for (const viewport of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`[${viewport.name}] /checkout renders cleanly with 0 console errors, valid images, no overflow, and instant upgrade`, async ({
      page,
    }) => {
      const consoleErrors = []
      const pageErrors = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text())
      })
      page.on('pageerror', (err) => pageErrors.push(err.message))

      await page.setViewportSize({ width: viewport.width, height: viewport.height })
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
      await page.route('**/api/payment/packages', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockPackages) }),
      )
      await page.route('**/api/invitation/my/slug/**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockDraftWithPremiumFeatures),
        }),
      )

      await page.goto(`${BASE}/checkout?slug=${mockDraftWithPremiumFeatures.slug}`)
      await expect(page.locator('text=Ringkasan Pesanan')).toBeVisible({ timeout: 10000 })

      // Check beginner-friendly copy & unverified notice
      await expect(page.locator('text=Link Undangan')).toBeVisible()
      await expect(page.locator('text=Custom Slug')).toHaveCount(0)
      await expect(page.locator('text=Kirim Ulang Verifikasi')).toBeVisible()

      // Check feature limit warning + instant upgrade button
      await expect(page.locator('text=Isi undanganmu melebihi paket Basic')).toBeVisible()
      const upgradeBtn = page.locator('button:has-text("Pindah ke Paket Premium")')
      await expect(upgradeBtn).toBeVisible()
      await upgradeBtn.click()
      await expect(page.locator('text=Isi undanganmu melebihi paket')).toHaveCount(0)

      // Wait for preview image load and verify naturalWidth > 0
      const imgMetrics = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'))
        await Promise.all(
          imgs.map(
            (img) =>
              img.complete ||
              new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true })
                img.addEventListener('error', resolve, { once: true })
              }),
          ),
        )
        return imgs.map((img) => ({ src: img.getAttribute('src'), width: img.naturalWidth }))
      })
      for (const img of imgMetrics) {
        expect(img.width, `Broken image: ${img.src}`).toBeGreaterThan(0)
      }

      // Check zero horizontal overflow
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflow).toBe(false)
      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })

    test(`[${viewport.name}] /payment/finish, /payment/pending, /payment/error render cleanly with 0 console errors & no overflow`, async ({
      page,
    }) => {
      const consoleErrors = []
      const pageErrors = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text())
      })
      page.on('pageerror', (err) => pageErrors.push(err.message))

      await page.setViewportSize({ width: viewport.width, height: viewport.height })

      await page.route('**/api/public/status', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
      )
      await page.route('**/api/telemetry/**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
      )

      // 1. Success state
      await page.route('**/api/payment/status/INV-77-OK', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            orderId: 'INV-77-OK',
            status: 'settlement',
            invitationSlug: 'raka-nadya',
            amount: 79000,
            package: 'premium',
            paymentMethod: 'qris',
            customerName: 'Raka Pratama',
            customerEmail: 'raka@example.com',
            settlementTime: '2026-12-07T12:00:00Z',
          }),
        }),
      )
      await page.goto(`${BASE}/payment/finish?order_id=INV-77-OK&transaction_status=settlement`)
      await expect(page.locator('#official-receipt')).toBeVisible({ timeout: 10000 })
      await expect(page.locator('text=Lunas Terverifikasi')).toBeVisible()
      await expect(page.locator('button:has-text("Cetak / Simpan Bukti Bayar")')).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
      ).toBe(false)

      // 2. Pending state
      await page.route('**/api/payment/status/INV-77-PEND', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            orderId: 'INV-77-PEND',
            status: 'pending',
            amount: 79000,
            package: 'premium',
            redirectUrl: 'https://app.sandbox.midtrans.com/snap/v2/vtweb/abc',
          }),
        }),
      )
      await page.goto(`${BASE}/payment/pending?order_id=INV-77-PEND&transaction_status=pending`)
      await expect(page.getByRole('heading', { name: 'Menunggu Pembayaran' })).toBeVisible({ timeout: 10000 })
      await expect(page.locator('a:has-text("Lanjutkan Pembayaran")')).toBeVisible()
      await expect(page.locator('button:has-text("Cek Ulang Status")')).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
      ).toBe(false)

      // 3. Error state
      await page.route('**/api/payment/status/INV-77-ERR', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            orderId: 'INV-77-ERR',
            status: 'failure',
            invitationSlug: 'raka-nadya',
          }),
        }),
      )
      await page.goto(`${BASE}/payment/error?order_id=INV-77-ERR`)
      await expect(page.locator('text=Pembayaran Tidak Berhasil')).toBeVisible({ timeout: 10000 })
      await expect(page.locator('a:has-text("Ulangi Pembayaran")')).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
      ).toBe(false)

      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }
})
