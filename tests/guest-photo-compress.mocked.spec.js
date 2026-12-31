import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

const MB = 1024 * 1024
const HEIC_FIXTURE = new URL('./fixtures/portrait.heic', import.meta.url)

async function openPortal(page) {
  const uploads = []
  await page.route('**/api/**', async (route) => {
    const request = route.request()
    const { pathname } = new URL(request.url())
    if (!pathname.startsWith('/api/')) return route.continue() // src/api/*.js from the dev server
    if (pathname.endsWith('/guest-photos/public/slug/demo')) {
      return route.fulfill({
        json: { invitation: { id: 1, slug: 'demo', coupleName: 'Adam & Hawa' }, photos: [] },
      })
    }
    if (pathname.endsWith('/guest-photos/demo/upload')) {
      const body = request.postDataBuffer()
      const head = body.toString('latin1')
      uploads.push({
        bytes: body.length,
        filename: head.match(/filename="([^"]+)"/)?.[1],
        type: head.match(/Content-Type: (image\/[^\r\n]+)/)?.[1],
      })
      return route.fulfill({ status: 201, json: { id: 'p1', isApproved: true } })
    }
    return route.fulfill({ json: {} })
  })
  await page.goto('/snap/demo')
  await expect(page.getByText('Bagikan Momen Hari Ini')).toBeVisible()
  return uploads
}

// Noise barely compresses, so this behaves like a heavy phone camera photo
async function makeLargeJpeg(page) {
  const base64 = await page.evaluate(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 4000
    canvas.height = 3000
    const context = canvas.getContext('2d')
    const image = context.createImageData(4000, 3000)
    for (let i = 0; i < image.data.length; i += 4) {
      const shade = 90 + (i % 16000) / 160
      image.data[i] = shade + Math.random() * 50
      image.data[i + 1] = shade + Math.random() * 50
      image.data[i + 2] = shade + Math.random() * 50
      image.data[i + 3] = 255
    }
    context.putImageData(image, 0, 0)
    return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]
  })
  return Buffer.from(base64, 'base64')
}

const choose = (page, file) => page.locator('input[type="file"]').setInputFiles(file)
const send = (page) => page.getByRole('button', { name: 'Kirim ke Galeri Tamu' }).click()

test.describe('Auto compress foto tamu', () => {
  test('foto di atas 5 MB dikompres ke WebP lalu terkirim', async ({ page }) => {
    const uploads = await openPortal(page)
    const buffer = await makeLargeJpeg(page)
    expect(buffer.length).toBeGreaterThan(5 * MB)

    await choose(page, { name: 'IMG_1.jpg', mimeType: 'image/jpeg', buffer })
    await send(page)

    await expect(page.getByText('Foto berhasil dikirim')).toBeVisible()
    expect(uploads).toHaveLength(1)
    expect(uploads[0]).toMatchObject({ filename: 'IMG_1.webp', type: 'image/webp' })
    expect(uploads[0].bytes).toBeLessThan(2 * MB)
  })

  test('memakai JPEG kalau browser tidak bisa membuat WebP', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.toBlob
      HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
        return original.call(this, callback, type === 'image/webp' ? 'image/png' : type, quality)
      }
    })
    const uploads = await openPortal(page)
    const buffer = await makeLargeJpeg(page)

    await choose(page, { name: 'IMG_2.jpg', mimeType: 'image/jpeg', buffer })
    await send(page)

    await expect(page.getByText('Foto berhasil dikirim')).toBeVisible()
    expect(uploads[0]).toMatchObject({ filename: 'IMG_2.jpg', type: 'image/jpeg' })
    expect(uploads[0].bytes).toBeLessThan(2 * MB)
  })

  for (const [label, name, mimeType] of [
    ['tipe HEIC', 'IMG_3.heic', 'image/heic'],
    ['berakhiran .jpg', 'IMG_3.jpg', 'image/jpeg'],
  ]) {
    test(`foto HEIC (${label}) dikonversi otomatis lalu terkirim`, async ({ page }) => {
      const uploads = await openPortal(page)
      await choose(page, { name, mimeType, buffer: readFileSync(HEIC_FIXTURE) })

      const preview = page.getByAltText('Pratinjau foto tamu')
      await expect
        .poll(() => preview.evaluate((img) => img.naturalWidth).catch(() => 0), { timeout: 30000 })
        .toBeGreaterThan(0)
      // Foto potret iPhone disimpan mendatar (400x300) plus info rotasi
      expect(await preview.evaluate((img) => [img.naturalWidth, img.naturalHeight])).toEqual([
        300, 400,
      ])

      await send(page)
      await expect(page.getByText('Foto berhasil dikirim')).toBeVisible()
      expect(uploads[0].type).toMatch(/^image\/(webp|jpeg)$/)
    })
  }

  for (const [label, header, message] of [
    ['HEIC rusak', '\0\0\0\x18ftypheic\0\0\0\0mif1heic', 'Foto HEIC gagal disiapkan'],
    ['file rusak', 'bukan foto sama sekali', 'Foto ini tidak bisa dibaca browser Anda'],
  ]) {
    test(`${label} menampilkan pesan dan tidak terkirim`, async ({ page }) => {
      const uploads = await openPortal(page)
      await choose(page, { name: 'IMG_4.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(header) })

      await expect(page.getByText(message)).toBeVisible({ timeout: 30000 })
      await expect(page.getByRole('button', { name: 'Kirim ke Galeri Tamu' })).toBeDisabled()
      expect(uploads).toHaveLength(0)
    })
  }

  test('foto di atas 25 MB ditolak sebelum dikompres', async ({ page }) => {
    const uploads = await openPortal(page)
    await choose(page, {
      name: 'IMG_5.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.alloc(25 * MB + 1),
    })

    await expect(page.getByText('Ukuran foto melebihi 25 MB')).toBeVisible()
    expect(uploads).toHaveLength(0)
  })
})
