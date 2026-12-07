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
  { id: 12, title: 'Undangan Pertama', slug: 'pertama', isPublished: true, package: 'premium' },
  { id: 13, title: 'Undangan Kedua', slug: 'kedua', isPublished: true, package: 'premium' },
]

test.describe('SAT-106: Guests & WhatsApp QA (Desktop 1280x800 & Mobile 390x844)', () => {
  for (const vp of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`[${vp.name}] /guests honors ?invitationId, validates invalid excel format, and renders with 0 errors & no overflow`, async ({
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
      await page.route('**/api/guests/invitation/12**', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
      )
      await page.route('**/api/guests/invitation/13**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            { id: 501, name: 'Tamu Undangan Kedua', phoneNumber: '08123456789', group: 'VIP', statusSend: 'unsent' },
          ]),
        }),
      )
      await page.route('**/api/invitation', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockInvitations) }),
      )

      await page.goto(`${BASE}/guests?invitationId=13`)
      await expect(page.locator('text=Tamu Undangan Kedua >> visible=true').first()).toBeVisible({ timeout: 10000 })

      // Upload non-Excel file -> friendly format instruction toast
      await page.setInputFiles('input[type="file"]', {
        name: 'tamu.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Budi 08123'),
      })
      await expect(page.locator('text=Format file harus Excel (.xlsx atau .xls)')).toBeVisible({ timeout: 5000 })

      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
    })
  }
})
