import { test, expect } from '@playwright/test'

const BASE = 'http://127.0.0.1:5173'

const mockInvitationPayload = {
  invitation: {
    id: 501,
    slug: 'romeo-juliet',
    title: 'Pernikahan Romeo & Juliet',
    template_slug: 'dark-elegant',
    is_published: true,
    isPublished: true,
    is_premium: true,
    isGuestPublic: false,
    content: {
      coupleName: 'Romeo & Juliet',
      groomName: 'Romeo Montague',
      brideName: 'Juliet Capulet',
      dateTime: '2026-12-20T09:00:00.000Z',
      selectedSections: ['hero', 'couple', 'event', 'rsvp', 'gift', 'footer'],
      akadLocation: {
        description: 'Masjid Agung Jakarta',
        dateTime: '2026-12-20T08:00:00.000Z',
        mapUrl: 'https://maps.google.com/?q=-6.2,106.8',
      },
      resepsiLocation: {
        description: 'Ballroom Hotel Indonesia',
        dateTime: '2026-12-20T11:00:00.000Z',
        mapUrl: 'https://maps.google.com/?q=-6.2,106.8',
      },
      designSettings: {
        triviaQuiz: {
          enabled: true,
          title: 'Seberapa Kenal Romeo & Juliet?',
          questions: [
            {
              question: 'Di mana mereka pertama kali bertemu?',
              options: ['Taman Kota', 'Pesta Topeng', 'Perpustakaan'],
              correctIndex: 1,
              funFact: 'Momen klasik yang tak terlupakan.',
            },
          ],
        },
      },
    },
  },
  guest: {
    id: 77,
    name: 'Budi Santoso',
    group: 'VIP',
    tableNumber: 'Meja VIP 1',
    sessionName: 'Resepsi Sesi 1',
    accessToken: 'QR-BUDI-77',
    rsvpStatus: 'pending',
  },
}

const mockRegistryItems = [
  {
    id: 'gift-1',
    itemName: 'Coffee Maker Espresso',
    category: 'Dapur',
    priceEstimate: 1200000,
    status: 'AVAILABLE',
    note: 'Warna hitam matte',
  },
]

test.describe('SAT-107: Guest Experience, Private Lock, Gift Registry & Engagement QA', () => {
  test.beforeEach(() => {
    test.setTimeout(30000)
  })

  for (const vp of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`[${vp.name}] renders invitation, E-Ticket, non-overlapping trivia & gift docks, rollback on 400 claim, and submits RSVP`, async ({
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
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ maintenance: false }),
        }),
      )
      await page.route('**/api/telemetry/**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true }),
        }),
      )
      await page.route('**/api/invitation/slug/romeo-juliet/guest/budi-vip**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockInvitationPayload),
        }),
      )
      await page.route('**/api/guest-messages/invitation/501**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        }),
      )
      let submittedRsvp = null
      await page.route('**/api/guest-messages', (route) => {
        submittedRsvp = route.request().postDataJSON()
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: { id: 900, ...submittedRsvp } }),
        })
      })
      await page.route('**/api/gift-registry/public/invitation/501**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockRegistryItems),
        }),
      )
      await page.route('**/api/gift-registry/public/gift-1/claim', (route) =>
        route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Kado sudah diklaim tamu lain' }),
        }),
      )

      await page.goto(`${BASE}/inv/romeo-juliet/budi-vip`)

      await expect(page).toHaveTitle(/Romeo Montague & Juliet Capulet/i)
      await expect(page.locator('text=Budi Santoso').first()).toBeVisible({ timeout: 10000 })

      // Open invitation from cover screen if cover button is present
      const openBtn = page.locator('button:has-text("Buka Undangan")').first()
      if (await openBtn.isVisible().catch(() => false)) {
        await openBtn.click()
      }

      // Verify E-Ticket button and modal
      const ticketBtn = page.locator('button:has-text("Tiket & QR Kehadiran")')
      await expect(ticketBtn).toBeVisible({ timeout: 10000 })
      await ticketBtn.click()
      await expect(page.locator('text=E-Ticket & QR Kehadiran')).toBeVisible()
      await expect(page.locator('text=Meja: Meja VIP 1')).toBeVisible()
      await expect(page.locator('text=Sesi: Resepsi Sesi 1')).toBeVisible()
      await expect(page.locator('img[alt="QR Code Kehadiran"]')).toBeVisible()
      await page.locator('button:has-text("Tutup")').first().click()

      // Verify floating Gift Registry & Trivia Dock do NOT overlap each other
      const giftTrigger = page.locator('[data-test="gift-registry-wrapper"] button').first()
      const triviaTrigger = page.locator('[data-testid="open-trivia-btn"]')
      await expect(giftTrigger).toBeVisible({ timeout: 10000 })
      await expect(triviaTrigger).toBeVisible({ timeout: 10000 })

      const giftBox = await giftTrigger.boundingBox()
      const triviaBox = await triviaTrigger.boundingBox()
      expect(giftBox).not.toBeNull()
      expect(triviaBox).not.toBeNull()
      const overlaps =
        giftBox.x < triviaBox.x + triviaBox.width &&
        giftBox.x + giftBox.width > triviaBox.x &&
        giftBox.y < triviaBox.y + triviaBox.height &&
        giftBox.y + giftBox.height > triviaBox.y
      expect(overlaps).toBe(false)

      // Open Trivia Quiz ("Kuis Seru") and verify question + close
      await triviaTrigger.click()
      await expect(page.locator('text=Kuis Seru').first()).toBeVisible()
      await expect(page.locator('text=Seberapa Kenal Romeo & Juliet?')).toBeVisible()
      await page.locator('button:has-text("Pesta Topeng")').click()
      await expect(page.locator('text=Tepat sekali.')).toBeVisible()
      await page.locator('button:has-text("Lihat Hasil Kuis")').click()
      await expect(page.locator('text=1 / 1')).toBeVisible()
      await page.locator('button[aria-label="Tutup"]').first().click()

      // Open Gift Registry & test optimistic rollback on 400 response
      await giftTrigger.click()
      await expect(page.locator('text=Wishlist Kado Pernikahan')).toBeVisible()
      await expect(page.locator('text=Coffee Maker Espresso')).toBeVisible()
      await page.locator('button:has-text("Saya Hadiahkan")').first().click()
      await expect(page.locator('text=Hadiahkan Kado Ini')).toBeVisible()
      await page.locator('input[placeholder*="Budi Santoso"]').fill('Budi Santoso')
      await page.locator('button:has-text("Konfirmasi Hadiahkan Kado")').click()
      // 400 triggers rollback so "Saya Hadiahkan" returns and error toast appears
      await expect(page.locator('text=Kado sudah diklaim tamu lain')).toBeVisible({ timeout: 5000 })
      await expect(page.locator('button:has-text("Saya Hadiahkan")').first()).toBeVisible({ timeout: 5000 })
      await page.locator('button[aria-label="Tutup modal"]').first().click()

      // Fill and submit RSVP form
      const rsvpSection = page.locator('#rsvp')
      await rsvpSection.scrollIntoViewIfNeeded()
      await rsvpSection.locator('input[placeholder="Nama Lengkap"]').fill('Budi Santoso')
      await rsvpSection.locator('label:has-text("Hadir")').click()
      await rsvpSection.locator('textarea[placeholder="Ucapan & Doa"]').fill('Selamat menempuh hidup baru!')
      await rsvpSection.locator('button:has-text("Kirim Konfirmasi")').click()

      await expect.poll(() => submittedRsvp).not.toBeNull()
      expect(submittedRsvp.guestName || submittedRsvp.senderName || submittedRsvp.name).toBe('Budi Santoso')

      // Check zero broken visible images
      const brokenImgs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img'))
          .filter((img) => {
            const style = window.getComputedStyle(img)
            return style.display !== 'none' && style.visibility !== 'hidden' && img.getBoundingClientRect().width > 0
          })
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src),
      )
      expect(brokenImgs).toEqual([])

      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
      // Exclude expected 400 resource/claim error triggered intentionally by rollback test
      const unexpectedConsoleErrors = consoleErrors.filter(
        (msg) => !msg.includes('status of 400') && !msg.includes('Claim error'),
      )
      expect(unexpectedConsoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }

  test('renders PrivateLockScreen when public invitation slug returns 403', async ({ page }) => {
    const pageErrors = []
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.route('**/api/public/status', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ maintenance: false }),
      }),
    )
    await page.route('**/api/telemetry/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      }),
    )
    await page.route('**/api/invitation/slug/romeo-locked', (route) =>
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Undangan bersifat privat. Gunakan tautan personal dari mempelai.',
        }),
      }),
    )

    await page.goto(`${BASE}/romeo-locked`)
    await expect(page.locator('h1', { hasText: 'Akses Khusus Tamu Undangan' })).toBeVisible({ timeout: 10000 })
    expect(pageErrors).toEqual([])
  })
})
