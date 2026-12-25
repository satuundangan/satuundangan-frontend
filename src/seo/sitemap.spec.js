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

  it('lists the love calculator and every theme page on the www host', async () => {
    const locs = await fallbackLocs()

    expect(locs).toContain('https://www.satuundangan.id/tools/love-calculator')
    for (const slug of Object.keys(THEME_SEO_DATA)) {
      expect(locs).toContain(`https://www.satuundangan.id/tema/${slug}`)
    }
    expect(locs.filter((loc) => !loc.startsWith('https://www.satuundangan.id/'))).toEqual([])
  })

  it('points robots.txt at the www sitemap', () => {
    const robots = readFileSync('public/robots.txt', 'utf8')
    expect(robots).toContain('Sitemap: https://www.satuundangan.id/sitemap.xml')
  })
})
