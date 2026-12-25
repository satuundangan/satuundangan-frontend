// @vitest-environment node
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { onRequest } from '../../functions/sitemap.xml.js'
import { THEME_SEO_DATA } from '../utils/themeSeoData.js'

describe('sitemap fallback and robots.txt (SAT-151)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  async function fallbackLocs() {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('backend down')))
    const res = await onRequest({
      request: new Request('https://www.satuundangan.id/sitemap.xml'),
    })
    return [...(await res.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
  }

  it('lists the love calculator, weton calculator, and every theme page on the www host', async () => {
    const locs = await fallbackLocs()

    expect(locs).toContain('https://www.satuundangan.id/tools/love-calculator')
    expect(locs).toContain('https://www.satuundangan.id/tools/kalkulator-weton')
    for (const slug of Object.keys(THEME_SEO_DATA)) {
      expect(locs).toContain(`https://www.satuundangan.id/tema/${slug}`)
    }
    expect(locs.filter((loc) => !loc.startsWith('https://www.satuundangan.id/'))).toEqual([])
  })

  it('ensures /tools/kalkulator-weton is merged even when backend sitemap omits it (SAT-156)', async () => {
    const backendXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://www.satuundangan.id/</loc></url>\n</urlset>`
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(backendXml, { status: 200 })))
    const res = await onRequest({
      request: new Request('https://www.satuundangan.id/sitemap.xml'),
    })
    const xml = await res.text()
    expect(xml).toContain('<loc>https://www.satuundangan.id/tools/kalkulator-weton</loc>')
    expect(xml).toContain('<loc>https://www.satuundangan.id/tools/love-calculator</loc>')
  })

  it('points robots.txt at the www sitemap and disallows private pages (SAT-160)', () => {
    const robots = readFileSync('public/robots.txt', 'utf8')
    expect(robots).toContain('Sitemap: https://www.satuundangan.id/sitemap.xml')
    expect(robots).toContain('Disallow: /guests')
    expect(robots).toContain('Disallow: /settings')
    expect(robots).toContain('Disallow: /guestbook')
    expect(robots).toContain('Disallow: /*?login=true')
  })
})
