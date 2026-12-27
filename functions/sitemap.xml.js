// Proxies /sitemap.xml to the backend's dynamic sitemap and ensures every static
// tool & programmatic SEO theme route from `THEME_SEO_DATA` is always present (SAT-156, SAT-162).
import { backendOriginFor } from '../src/seo/seoRoutes.js'
import { THEME_SEO_DATA } from '../src/utils/themeSeoData.js'

const BASE_STATIC_URLS = [
  { loc: 'https://www.satuundangan.id/', changefreq: 'weekly', priority: '1.0' },
  { loc: 'https://www.satuundangan.id/blog', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://www.satuundangan.id/templates', changefreq: 'weekly', priority: '0.8' },
  { loc: 'https://www.satuundangan.id/tools/love-calculator', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://www.satuundangan.id/tools/kalkulator-weton', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://www.satuundangan.id/wedding-planner', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://www.satuundangan.id/create', changefreq: 'monthly', priority: '0.7' },
  { loc: 'https://www.satuundangan.id/tentang-kami', changefreq: 'monthly', priority: '0.5' },
  { loc: 'https://www.satuundangan.id/terms', changefreq: 'yearly', priority: '0.3' },
  { loc: 'https://www.satuundangan.id/privacy', changefreq: 'yearly', priority: '0.3' },
]

const THEME_URLS = Object.keys(THEME_SEO_DATA).map((slug) => ({
  loc: `https://www.satuundangan.id/tema/${slug}`,
  changefreq: 'weekly',
  priority: '0.8',
}))

const REQUIRED_URLS = [
  { loc: 'https://www.satuundangan.id/tools/love-calculator', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://www.satuundangan.id/tools/kalkulator-weton', changefreq: 'weekly', priority: '0.9' },
  ...THEME_URLS,
]

function urlBlock(entry) {
  return `  <url>\n    <loc>${entry.loc}</loc>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
}

const FALLBACK_SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
  ...BASE_STATIC_URLS,
  ...THEME_URLS,
]
  .map(urlBlock)
  .join('\n')}\n</urlset>`

const RESPONSE_HEADERS = {
  'content-type': 'application/xml; charset=utf-8',
  'cache-control': 'public, max-age=3600',
}

function ensureRequiredUrls(xml) {
  const missing = REQUIRED_URLS.filter((entry) => !xml.includes(`<loc>${entry.loc}</loc>`))
  if (!missing.length || !xml.includes('</urlset>')) return xml
  const blocks = missing.map(urlBlock).join('\n')
  return xml.replace('</urlset>', `${blocks}\n</urlset>`)
}

export async function onRequest(context) {
  const url = new URL(context.request.url)
  const origin = backendOriginFor(url.hostname)

  try {
    const res = await fetch(`${origin}/sitemap.xml`, {
      headers: { accept: 'application/xml' },
      signal: AbortSignal.timeout(5000),
    })
    if (res.ok) {
      const xml = ensureRequiredUrls(await res.text())
      return new Response(xml, { status: 200, headers: RESPONSE_HEADERS })
    }
  } catch {
    // fall through to the static fallback below
  }

  return new Response(FALLBACK_SITEMAP, { status: 200, headers: RESPONSE_HEADERS })
}
