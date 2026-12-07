import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

const mockUser = {
  id: 1,
  name: 'Raka Pratama',
  email: 'raka@example.com',
  isApproved: true,
  emailVerifiedAt: '2026-06-06T00:00:00.000Z',
}

const mockInvitations = [
  {
    id: 12,
    title: 'Pernikahan Romeo & Juliet',
    slug: 'romeo-juliet',
    isPublished: true,
    package: 'luxury',
  },
]

const validPngBase64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

test.describe('SAT-108: Hari-H Reception Operations QA (/guestbook, /snap/:slug, /live-screen/:slug)', () => {
  test.beforeEach(() => {
    test.setTimeout(30000)
  })

  test('[desktop 1280x800] /guestbook handles Standee QR, Walk-in Check-in, Souvenir toggle & Photo Moderation', async ({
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
    await page.route('**/api/invitation', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockInvitations) }),
    )
    await page.route('**/api/guest-messages/invitation/12**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ id: 1, guestName: 'Andi', message: 'Selamat berbahagia!', rsvpStatus: 'hadir' }]),
      }),
    )
    await page.route('**/api/guest-messages/song-requests/12**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ totalRequests: 0, songs: [] }) }),
    )
    await page.route('**/api/guests/invitation/12/check-in-summary**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ totalGuests: 1, checkedInCount: 0 }) }),
    )
    await page.route('**/api/guests/invitation/12', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 501,
            name: 'Budi Santoso',
            phoneNumber: '08123456789',
            group: 'VIP',
            tableNumber: 'Meja VIP 1',
            sessionName: 'Resepsi Sesi 1',
            checkedInAt: null,
            souvenirGiven: false,
          },
        ]),
      }),
    )
    let walkInPayload = null
    await page.route('**/api/guests/invitation/12/walk-in', (route) => {
      walkInPayload = route.request().postDataJSON()
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            id: 999,
            ...walkInPayload,
            checkedInAt: '2026-12-20T10:00:00.000Z',
          },
        }),
      })
    })
    await page.route('**/api/guest-photos/invitation/12**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'gp-1',
            imageUrl: `data:image/png;base64,${validPngBase64}`,
            guestName: 'Sinta',
            caption: 'Foto bersama',
            isApproved: false,
          },
        ]),
      }),
    )

    await page.goto(`${BASE}/guestbook`)
    await expect(page.locator('h2', { hasText: 'QR Code Meja Resepsi' })).toBeVisible({ timeout: 10000 })

    // Open & close Standee Print modal
    await page.locator('button:has-text("Cetak Standee")').first().click()
    await expect(page.locator('h3', { hasText: 'Cetak Standee Meja Resepsi' })).toBeVisible()
    await page
      .locator('h3:has-text("Cetak Standee Meja Resepsi")')
      .locator('xpath=ancestor::div[contains(@class,"justify-between")]')
      .locator('button')
      .click()
    await expect(page.locator('h3', { hasText: 'Cetak Standee Meja Resepsi' })).toBeHidden()

    // Switch to Scanner Panitia tab
    await page.locator('button:has-text("Scanner Panitia")').first().click()
    await expect(page.locator('text=Budi Santoso').first()).toBeVisible()

    // Test friendly camera error guidance when hardware camera / permission is unavailable
    await page.locator('button:has-text("Aktifkan Scanner")').click()
    await expect(page.locator('[data-testid="camera-error-message"]')).toBeVisible({ timeout: 5000 })

    // Trigger Walk-in modal
    await page.locator('button:has-text("Tamu Datang Langsung (Walk-in)")').first().click()
    await expect(page.locator('h3', { hasText: 'Check-in Tamu Walk-in' })).toBeVisible()
    await page.locator('input[placeholder*="Bapak Joko"]').fill('Pak Joko Walkin')
    await page.locator('button:has-text("Check-in Sekarang (0ms Live)")').click()
    await expect.poll(() => walkInPayload).not.toBeNull()
    expect(walkInPayload.name).toBe('Pak Joko Walkin')

    // Switch to Galeri Tamu (Memory Wall) moderation tab
    await page.locator('button:has-text("Galeri Tamu (Memory Wall)")').first().click()
    await expect(page.locator('text=Sinta').first()).toBeVisible()

    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
    const unexpectedConsoleErrors = consoleErrors.filter((m) => !m.includes('Failed to start camera'))
    expect(unexpectedConsoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  for (const vp of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`[${vp.name}] /snap/:slug validates invalid/oversized files and uploads valid photo cleanly`, async ({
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
      await page.route('**/api/guest-photos/public/slug/romeo-juliet**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            invitation: { id: 12, slug: 'romeo-juliet', coupleName: 'Romeo & Juliet' },
            photos: [
              {
                id: 'gp-existing',
                imageUrl: `data:image/png;base64,${validPngBase64}`,
                guestName: 'Dewi',
                caption: 'Cantik sekali dekorasinya!',
                isApproved: true,
              },
            ],
          }),
        }),
      )
      await page.route('**/api/guest-photos/romeo-juliet/upload**', (route) =>
        route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'gp-new',
            imageUrl: `data:image/png;base64,${validPngBase64}`,
            guestName: 'Andi',
            caption: 'Candid pelaminan',
            isApproved: true,
          }),
        }),
      )

      await page.goto(`${BASE}/snap/romeo-juliet`)
      await expect(page.locator('text=Galeri Foto Tamu (Memory Wall)')).toBeVisible({ timeout: 10000 })

      // 1. Invalid format
      await page.setInputFiles('input[type="file"]', {
        name: 'catatan.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('bukan gambar'),
      })
      await expect(page.locator('text=Format file tidak didukung')).toBeVisible()

      // 2. Oversized > 5 MB
      await page.setInputFiles('input[type="file"]', {
        name: 'terlalu-besar.jpg',
        mimeType: 'image/jpeg',
        buffer: Buffer.alloc(5 * 1024 * 1024 + 100),
      })
      await expect(page.locator('text=Ukuran foto melebihi 5 MB')).toBeVisible()

      // 3. Valid upload
      await page.setInputFiles('input[type="file"]', {
        name: 'candid.png',
        mimeType: 'image/png',
        buffer: Buffer.from(validPngBase64, 'base64'),
      })
      await page.locator('#snap-guest-name').fill('Andi')
      await page.locator('#snap-caption').fill('Candid pelaminan')
      await page.locator('button:has-text("Kirim ke Galeri Tamu")').click()

      await expect(page.locator('text=Foto berhasil dikirim ke Memory Wall')).toBeVisible({ timeout: 5000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }

  test('[desktop 16:9 1280x720] /live-screen/:slug shows Indonesian stage copy, greeting popup, theme toggle & valid slides', async ({
    page,
  }) => {
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text())
    })
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.setViewportSize({ width: 1280, height: 720 })

    await page.route('**/api/public/status', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ maintenance: false }) }),
    )
    await page.route('**/api/telemetry/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
    )
    await page.route('**/api/invitation/slug/romeo-juliet/live-feed**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          invitation: {
            id: 12,
            slug: 'romeo-juliet',
            coupleName: 'Romeo & Juliet',
            groomName: 'Romeo',
            brideName: 'Juliet',
            galleryImages: [],
          },
          recentCheckIns: [
            {
              id: 'ci-101',
              name: 'Dr. Kartika Putri',
              group: 'VIP Keluarga',
              checkedInAt: '2026-12-20T10:05:00.000Z',
            },
          ],
          wishes: [{ id: 'w-1', senderName: 'Fajar', message: 'Sakinah mawaddah warahmah!', attendance: 'ATTENDING' }],
        }),
      }),
    )
    await page.route('**/api/guest-photos/live-feed/romeo-juliet**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ photos: [] }),
      }),
    )

    await page.goto(`${BASE}/live-screen/romeo-juliet`)
    await expect(page.locator('text=Layar Sapa Proyektor · Satu Undangan')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('text=Layar Sambutan Resepsi')).toBeVisible()
    await expect(page.locator('[data-testid="greeting-modal"]')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('[data-testid="greeting-guest-name"]')).toContainText('Dr. Kartika Putri')

    // Wait for greeting popup to finish or dismiss, then wake operator toolbar before toggling theme
    await expect(page.locator('[data-testid="greeting-modal"]')).toBeHidden({ timeout: 12000 })
    await page.mouse.move(400, 300)
    await page.locator('[data-testid="btn-toggle-theme"]').click()
    await page.locator('[data-testid="theme-option-light"]').click()
    await expect(page.locator('[data-testid="live-screen-container"]')).toHaveClass(/bg-\[#faf7f2\]/)

    // Verify all visible images loaded properly
    const brokenImgs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => {
          const s = window.getComputedStyle(img)
          return s.display !== 'none' && s.visibility !== 'hidden' && img.getBoundingClientRect().width > 0
        })
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src),
    )
    expect(brokenImgs).toEqual([])
    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })
})
