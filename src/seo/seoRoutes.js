// Pure SEO route-resolution helpers.
//
// No Vue, no DOM, no Workers-runtime dependency: this module is imported both by the Vitest
// suite (as plain ESM) and by `functions/_middleware.js` / `functions/sitemap.xml.js` (bundled by
// the Cloudflare Pages Functions esbuild step via a relative import out of `functions/`). Nothing
// in the Vue app imports this module, so it never ships in the client bundle.

import { getThemeBySlug, resolveThemeSeo } from '../utils/themeSeoData.js'
import { ORIGINAL_SLUG_ALIASES } from '../utils/originalTemplateOverrides.js'
import { resolveBlogRecommendations } from '../utils/blogTopicRecommendations.js'
import { applyArticleSeoOverrides } from './articleOverrides.js'

export const CANONICAL_ORIGIN = 'https://www.satuundangan.id'

// Version-suffixed on purpose: social scrapers cache a preview against its URL for a long
// time, and the CDN caches the path itself. Regenerating the card means bumping this filename
// (and scripts/generate-og-image.js's OG_IMAGE_FILE) so crawlers refetch instead of serving
// the old card.
export const DEFAULT_OG_IMAGE = 'https://www.satuundangan.id/og-image-v1.jpg'

const LOVE_CALCULATOR_SEO = {
  title: 'Kalkulator Kecocokan Cinta, Nama & Zodiak - Satu Undangan',
  description:
    'Cek kecocokan nama, zodiak, dan weton jodoh pasanganmu secara gratis di browser. Dapatkan rekomendasi desain undangan pernikahan sesuai karakter kalian.',
  canonicalPath: '/tools/love-calculator',
  ogType: 'website',
}

const WETON_CALCULATOR_SEO = {
  title: 'Kalkulator Weton Jodoh Primbon Jawa Online Gratis - Satu Undangan',
  description:
    'Hitung kecocokan weton jodoh berdasarkan tanggal lahir dan neptu Hari + Pasaran menurut Primbon Jawa (Pegat hingga Pesthi), lengkap dengan tabel neptu, contoh hitungan, dan FAQ.',
  canonicalPath: '/tools/kalkulator-weton',
  ogType: 'website',
}

// Static, non-blog public routes.
export const STATIC_ROUTE_SEO = {
  '/tools/love-calculator': LOVE_CALCULATOR_SEO,
  '/kalkulator-cinta': LOVE_CALCULATOR_SEO,
  '/tools/kalkulator-cinta': LOVE_CALCULATOR_SEO,
  '/tools/kalkulator-weton': WETON_CALCULATOR_SEO,
  '/kalkulator-weton': WETON_CALCULATOR_SEO,
  '/': {
    title: 'Satu Undangan - Buat Undangan Digital Pernikahan',
    description:
      'Buat undangan pernikahan digital impianmu dengan fitur premium, pesan pribadi siap dibagikan via WhatsApp, dan Free Wedding Planner & Kalkulator Budget terpadu.',
    canonicalPath: '/',
    ogType: 'website',
  },
  '/blog': {
    title: 'Blog & Artikel Undangan Digital - Satu Undangan',
    description:
      'Kumpulan tips, inspirasi, dan panduan lengkap seputar undangan pernikahan digital, mulai dari pemilihan tema dan desain hingga cara menyebarkannya ke tamu.',
    canonicalPath: '/blog',
    ogType: 'website',
  },
  '/templates': {
    title: 'Katalog Template Undangan Digital - Satu Undangan',
    description:
      'Jelajahi puluhan desain template undangan pernikahan digital eksklusif, dari gaya minimalis hingga mewah, siap dipakai untuk hari bahagiamu.',
    canonicalPath: '/templates',
    ogType: 'website',
  },
  '/wedding-planner': {
    title: 'Free Wedding Planner & Kalkulator Budget Pernikahan - Satu Undangan',
    description:
      'Aplikasi wedding planner online gratis: kalkulator estimasi & realisasi budget, countdown checklist persiapan H-180, kontak vendor, dan susunan rundown hari H.',
    canonicalPath: '/wedding-planner',
    ogType: 'website',
  },
  '/create': {
    title: 'Buat Undangan Digital Pernikahan - Satu Undangan',
    description:
      'Mulai buat undangan pernikahan digitalmu sendiri hanya dalam hitungan menit. Pilih template, isi data acara, lalu sebarkan ke tamu dengan mudah.',
    canonicalPath: '/create',
    ogType: 'website',
  },
  '/tentang-kami': {
    title: 'Tentang Kami - Satu Undangan',
    description:
      'Kenali lebih dekat Satu Undangan, platform undangan pernikahan digital yang membantu pasangan menyebarkan kabar bahagia dengan mudah dan elegan.',
    canonicalPath: '/tentang-kami',
    ogType: 'website',
  },
  '/terms': {
    title: 'Syarat & Ketentuan - Satu Undangan',
    description:
      'Baca syarat dan ketentuan penggunaan layanan Satu Undangan sebelum membuat, mempublikasikan, dan membagikan undangan pernikahan digitalmu.',
    canonicalPath: '/terms',
    ogType: 'website',
  },
  '/syarat-ketentuan': {
    title: 'Syarat & Ketentuan - Satu Undangan',
    description:
      'Halaman syarat dan ketentuan Satu Undangan kini berada di /terms. Baca ketentuan lengkap penggunaan layanan undangan pernikahan digital kami di sana.',
    canonicalPath: '/terms',
    ogType: 'website',
  },
  '/privacy': {
    title: 'Kebijakan Privasi - Satu Undangan',
    description:
      'Pelajari bagaimana Satu Undangan mengumpulkan, menggunakan, dan melindungi data pribadimu saat membuat undangan pernikahan digital di platform kami.',
    canonicalPath: '/privacy',
    ogType: 'website',
  },
  '/kebijakan-privasi': {
    title: 'Kebijakan Privasi - Satu Undangan',
    description:
      'Halaman kebijakan privasi Satu Undangan kini berada di /privacy. Pelajari cara kami mengumpulkan dan melindungi data pribadi penggunanya di sana.',
    canonicalPath: '/privacy',
    ogType: 'website',
  },
}

// Private / utility routes that must never be indexed by search engines (SAT-160).
export const PRIVATE_NOINDEX_PREFIXES = [
  '/dashboard',
  '/guests',
  '/guestbook',
  '/settings',
  '/invitations',
  '/admin',
  '/checkout',
  '/payment',
  '/preview',
  '/login',
  '/auth',
  '/reset-password',
  '/legal-consent',
  '/planner',
  '/live-screen',
  '/snap',
  '/wo-rundown',
  '/pantau-anak-krakatau',
  '/smoke-studio',
  '/affiliate',
  '/reseller',
]

// Metadata catalog for /demo/:slug pages (SAT-163).
export const DEMO_TEMPLATE_SEO = {
  'azure-shores': { name: 'Azure Shores', style: 'pantai modern dan elegan' },
  'bali-payas-agung': { name: 'Bali Payas Agung', style: 'adat Bali klasik berornamen emas' },
  'batak-ragi-hotang': { name: 'Batak Ragi Hotang', style: 'adat Batak bermotif ulos' },
  'betawi-palang-pintu': { name: 'Betawi Palang Pintu', style: 'adat Betawi tradisional' },
  'botanical-watercolor': { name: 'Botanical Watercolor', style: 'floral cat air romantis' },
  'bugis-saoraja': { name: 'Bugis Saoraja', style: 'adat Bugis Makassar bernuansa kerajaan' },
  'celestial-sparkle': { name: 'Celestial Sparkle', style: 'langit malam berbintang romantis' },
  'cyberpunk-neon': { name: 'Cyberpunk Neon', style: 'futuristik neon pop culture' },
  'dark-elegant': { name: 'Dark Elegant', style: 'elegan gelap mewah dan klasik' },
  'dayak-ngaju-benang-bintik': { name: 'Dayak Ngaju Benang Bintik', style: 'adat Dayak Kalimantan khas' },
  'doodle-sage-love': { name: 'Doodle Sage Love', style: 'ilustrasi doodle ceria warna sage' },
  'demon-slayer': { name: 'Lentera Wisteria', style: 'ilustrasi malam festival Jepang bernuansa wisteria' },
  'lentera-wisteria': { name: 'Lentera Wisteria', style: 'ilustrasi malam festival Jepang bernuansa wisteria', thumbSlug: 'demon-slayer' },
  'editorial-magazine': { name: 'Editorial Magazine', style: 'majalah modern minimalis' },
  'elysian-parallax': { name: 'Elysian Parallax', style: 'sinematik modern dengan animasi halus' },
  'islami-emas': { name: 'Islami Emas', style: 'walimatul ursy Islami bernuansa emas' },
  'jawa-truntum': { name: 'Jawa Truntum', style: 'adat Jawa keraton bermotif batik Truntum' },
  'kimi-no-na-wa': { name: 'Komet Senja', style: 'ilustrasi langit senja dan lintasan komet romantis' },
  'komet-senja': { name: 'Komet Senja', style: 'ilustrasi langit senja dan lintasan komet romantis', thumbSlug: 'kimi-no-na-wa' },
  'light-modern': { name: 'Light Modern', style: 'minimalis bersih bernuansa terang' },
  'love-line': { name: 'Love Line', style: 'minimalis ilustrasi garis seni' },
  'meowly-married': { name: 'Meowly Married', style: 'ilustrasi kucing manis dan playful' },
  'minang-suntiang-emas': { name: 'Minang Suntiang Emas', style: 'adat Minangkabau merah marun dan emas' },
  'minimalist-terra': { name: 'Minimalist Terra', style: 'rustic minimalis warna terracotta' },
  'modern-noir': { name: 'Modern Noir', style: 'editorial monokrom hitam putih' },
  'moroccan-marrakech-gold': { name: 'Moroccan Marrakech Gold', style: 'Islami arsitektur Maroko emas' },
  naruto: { name: 'Desa Daun Senja', style: 'ilustrasi desa pegunungan musim gugur dan gulungan surat' },
  'desa-daun-senja': { name: 'Desa Daun Senja', style: 'ilustrasi desa pegunungan musim gugur dan gulungan surat', thumbSlug: 'naruto' },
  'old-money-monogram': { name: 'Old Money Monogram', style: 'quiet luxury klasik bermonogram' },
  'one-piece': { name: 'Pelayaran Berdua', style: 'ilustrasi petualangan samudra, bahtera kayu, dan kompas' },
  'pelayaran-berdua': { name: 'Pelayaran Berdua', style: 'ilustrasi petualangan samudra, bahtera kayu, dan kompas', thumbSlug: 'one-piece' },
  'palembang-aesan-gede': { name: 'Palembang Aesan Gede', style: 'adat Palembang songket emas' },
  'pixel-quest': { name: 'Pixel Quest', style: 'game retro pixel art 8-bit' },
  'purrfect-match': { name: 'Purrfect Match', style: 'tema kucing romantis ceria' },
  'retro-nostalgia': { name: 'Retro Nostalgia', style: 'vintage retro hangat' },
  'royal-emerald': { name: 'Royal Emerald', style: 'mewah hijau zamrud dan aksen emas' },
  'royal-gold': { name: 'Royal Gold', style: 'mewah klasik bernuansa emas' },
  'sakura-blossom': { name: 'Sakura Blossom', style: 'bunga sakura Jepang romantis' },
  'strawberry-matcha': { name: 'Strawberry Matcha', style: 'pastel modern lembut dan ceria' },
  'sunda-sabilulungan': { name: 'Sunda Sabilulungan', style: 'adat Sunda Parahyangan bernuansa hijau sage' },
}

const HTML_TAG_RE = /<[^>]*>/g
const MAX_DESCRIPTION_LENGTH = 200

/** Strip a single trailing slash, except for the root path. */
export function normalizePath(pathname) {
  if (!pathname) return '/'
  if (pathname === '/') return '/'
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
}

/** True when the raw HTML response for this path should never be touched by the middleware. */
export function shouldSkipSeo(pathname) {
  if (!pathname) return false
  if (pathname === '/api' || pathname.startsWith('/api/')) return true
  const segments = pathname.split('/')
  const lastSegment = segments[segments.length - 1]
  return lastSegment.includes('.')
}

/** True when the URL is a private app page or login-redirect query that must be noindex (SAT-160). */
export function shouldNoIndex(pathname, searchParams = null) {
  if (searchParams) {
    if (searchParams.get('login') === 'true' || searchParams.has('redirect')) {
      return true
    }
  }
  const key = normalizePath(pathname).toLowerCase()
  return PRIVATE_NOINDEX_PREFIXES.some(
    (prefix) => key === prefix || key.startsWith(`${prefix}/`),
  )
}

/** Resolve SEO for one of the known static routes, or `null` for anything else. */
export function resolveStaticSeo(pathname) {
  const key = normalizePath(pathname)
  const entry = STATIC_ROUTE_SEO[key]
  if (!entry) return null

  const canonical = CANONICAL_ORIGIN + entry.canonicalPath
  return {
    title: entry.title,
    description: entry.description,
    canonical,
    ogImage: DEFAULT_OG_IMAGE,
    ogType: entry.ogType,
    url: canonical,
  }
}

/** Extract the slug from exactly `/blog/<one-segment>`; `null` for anything else. */
export function blogSlugFrom(pathname) {
  const key = normalizePath(pathname)
  const match = key.match(/^\/blog\/([^/]+)$/)
  return match ? match[1] : null
}

export { resolveThemeSeo }

// Short URL aliases -> canonical `/tema/undangan-digital-*` path (SAT-158).
export const THEME_SHORT_ALIASES = {
  jawa: 'undangan-digital-adat-jawa',
  'adat-jawa': 'undangan-digital-adat-jawa',
  sunda: 'undangan-digital-adat-sunda',
  'adat-sunda': 'undangan-digital-adat-sunda',
  minang: 'undangan-digital-adat-minang',
  minangkabau: 'undangan-digital-adat-minang',
  padang: 'undangan-digital-adat-minang',
  'adat-minang': 'undangan-digital-adat-minang',
  islami: 'undangan-digital-islami',
  syari: 'undangan-digital-islami',
  'walimatul-ursy': 'undangan-digital-islami',
  bali: 'undangan-digital-adat-bali',
  'adat-bali': 'undangan-digital-adat-bali',
  batak: 'undangan-digital-adat-batak',
  'adat-batak': 'undangan-digital-adat-batak',
  betawi: 'undangan-digital-adat-betawi',
  'adat-betawi': 'undangan-digital-adat-betawi',
  palembang: 'undangan-digital-adat-palembang',
  'adat-palembang': 'undangan-digital-adat-palembang',
  bugis: 'undangan-digital-adat-bugis',
  makassar: 'undangan-digital-adat-bugis',
  'adat-bugis': 'undangan-digital-adat-bugis',
  dayak: 'undangan-digital-adat-dayak',
  'adat-dayak': 'undangan-digital-adat-dayak',
  minimalis: 'undangan-digital-modern-minimalis',
  modern: 'undangan-digital-modern-minimalis',
  'modern-minimalis': 'undangan-digital-modern-minimalis',
  luxury: 'undangan-digital-quiet-luxury',
  'quiet-luxury': 'undangan-digital-quiet-luxury',
  mewah: 'undangan-digital-quiet-luxury',
  rustic: 'undangan-digital-rustic-floral',
  floral: 'undangan-digital-rustic-floral',
  'rustic-floral': 'undangan-digital-rustic-floral',
  anime: 'undangan-digital-anime-wibu',
  wibu: 'undangan-digital-anime-wibu',
  game: 'undangan-digital-game-pixel-retro',
  gaming: 'undangan-digital-game-pixel-retro',
  pixel: 'undangan-digital-game-pixel-retro',
  jepang: 'undangan-digital-jepang-sakura',
  sakura: 'undangan-digital-jepang-sakura',
  kucing: 'undangan-digital-pop-culture-kreatif',
  ilustrasi: 'undangan-digital-pop-culture-kreatif',
}

/** Return canonical `/tema/<full-slug>` redirect target for short aliases, else `null`. */
export function resolveThemeAliasRedirect(pathname) {
  const raw = themeSlugFrom(pathname)
  if (!raw) return null
  const clean = raw.toLowerCase()
  const target = THEME_SHORT_ALIASES[clean]
  return target && target !== clean ? `/tema/${target}` : null
}

/** Pre-hydration semantic HTML for `/tema/:slug` crawlers (fixes Crawled-not-indexed on Islami & hubs). */
export function buildThemeCrawlerHtml(themeSlug) {
  const theme = getThemeBySlug(themeSlug)
  if (!theme) return ''
  const highlights = (theme.highlights || [])
    .map((h) => `<li><strong>${escapeHtml(h.title)}:</strong> ${escapeHtml(h.desc || '')}</li>`)
    .join('')
  const demos = (theme.curatedTemplateSlugs || [])
    .map((slug) => {
      const label = DEMO_TEMPLATE_SEO[slug]?.name || formatSlugLabel(slug)
      return `<li><a href="/demo/${encodeURIComponent(slug)}">Demo Undangan Digital ${escapeHtml(label)}</a></li>`
    })
    .join('')
  const steps = (theme.traditionGuide?.steps || [])
    .map((s) => `<li><strong>${escapeHtml(s.name)}:</strong> ${escapeHtml(s.description)}</li>`)
    .join('')
  const faqs = (theme.faqs || [])
    .map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`)
    .join('')
  const related = (theme.relatedLinks || [])
    .map((l) => `<li><a href="${escapeHtml(l.to)}">${escapeHtml(l.label)}</a></li>`)
    .join('')

  return `
    <main>
      <nav aria-label="Breadcrumb"><a href="/">Beranda</a> / <a href="/templates">Katalog Tema</a> / ${escapeHtml(theme.name)}</nav>
      <header>
        <h1>${escapeHtml(theme.h1)}</h1>
        <p>${escapeHtml(theme.heroSubtitle)}</p>
        ${highlights ? `<ul>${highlights}</ul>` : ''}
      </header>
      <section>
        <h2>Pilihan Desain ${escapeHtml(theme.name)}</h2>
        <ul>${demos}</ul>
      </section>
      ${
        theme.traditionGuide
          ? `<section><h2>${escapeHtml(theme.traditionGuide.title)}</h2><p>${escapeHtml(theme.traditionGuide.intro)}</p><ol>${steps}</ol></section>`
          : ''
      }
      ${related ? `<section><h2>Panduan Artikel &amp; Alat Terkait</h2><ul>${related}</ul></section>` : ''}
      ${faqs ? `<section><h2>Pertanyaan Seputar ${escapeHtml(theme.name)}</h2>${faqs}</section>` : ''}
      <p><a href="/wedding-planner">Buka Wedding Planner gratis</a> · <a href="/templates">Lihat semua template</a></p>
    </main>`
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c')
}

/** SSR BreadcrumbList + FAQPage JSON-LD for `/tema/:slug`. */
export function buildThemeJsonLdHtml(themeSlug) {
  const theme = getThemeBySlug(themeSlug)
  if (!theme) return ''
  const canonical = `${CANONICAL_ORIGIN}/tema/${theme.slug}`
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: CANONICAL_ORIGIN },
      { '@type': 'ListItem', position: 2, name: 'Katalog Tema', item: `${CANONICAL_ORIGIN}/templates` },
      { '@type': 'ListItem', position: 3, name: theme.name, item: canonical },
    ],
  }
  let html = `<script type="application/ld+json">${safeJsonLd(breadcrumb)}</script>`
  if (theme.faqs && theme.faqs.length) {
    const faq = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: theme.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    }
    html += `<script type="application/ld+json">${safeJsonLd(faq)}</script>`
  }
  return html
}

/** Pre-hydration semantic HTML for `/blog/:slug` crawlers (SAT-121, SAT-159). */
export function buildBlogCrawlerHtml(article) {
  if (!article || typeof article !== 'object') return ''
  const hydrated = applyArticleSeoOverrides(article)
  const title = hydrated.title || hydrated.metaTitle || 'Artikel Satu Undangan'
  const summary = stripHtml(hydrated.excerpt || hydrated.metaDescription || '')
  const bodySnippet = stripHtml(hydrated.content || '').trim().slice(0, 1200)
  const rec = resolveBlogRecommendations(hydrated)
  const themeLinks = rec.templates
    .map(
      (t) =>
        `<li><a href="/demo/${encodeURIComponent(t.slug)}?utm_source=blog&amp;utm_medium=article_cta&amp;utm_campaign=${encodeURIComponent(rec.articleSlug)}">Demo ${escapeHtml(t.name)}</a></li>`,
    )
    .join('')

  return `
    <main>
      <article>
        <nav aria-label="Breadcrumb"><a href="/">Beranda</a> / <a href="/blog">Blog</a></nav>
        <h1>${escapeHtml(title)}</h1>
        ${summary ? `<p>${escapeHtml(summary)}</p>` : ''}
        ${bodySnippet ? `<p>${escapeHtml(bodySnippet)}</p>` : ''}
        <section>
          <h2>Rekomendasi Desain: ${escapeHtml(rec.theme.label)}</h2>
          <p><a href="/tema/${encodeURIComponent(rec.theme.slug)}">${escapeHtml(rec.theme.label)}</a></p>
          <ul>${themeLinks}</ul>
          <p><a href="/wedding-planner">${escapeHtml(rec.plannerCallout.buttonLabel)}</a></p>
        </section>
      </article>
    </main>`
}

/** SSR BlogPosting JSON-LD for `/blog/:slug`. */
export function buildBlogJsonLdHtml(article, pathname) {
  if (!article || typeof article !== 'object') return ''
  const hydrated = applyArticleSeoOverrides(article)
  const seo = seoFromArticle(hydrated, pathname)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: hydrated.title || seo.title,
    description: seo.description,
    image: [seo.ogImage],
    datePublished: hydrated.publishedAt || hydrated.createdAt || undefined,
    dateModified: hydrated.updatedAt || hydrated.publishedAt || hydrated.createdAt || undefined,
    author: { '@type': 'Organization', name: 'Tim Editorial SatuUndangan', url: CANONICAL_ORIGIN },
    publisher: {
      '@type': 'Organization',
      name: 'Satu Undangan',
      logo: { '@type': 'ImageObject', url: `${CANONICAL_ORIGIN}/logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': seo.canonical },
  }
  return `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`
}

/** Extract the slug from exactly `/tema/<one-segment>`; `null` for anything else. */
export function themeSlugFrom(pathname) {
  const key = normalizePath(pathname)
  const match = key.match(/^\/tema\/([^/]+)$/)
  return match ? match[1] : null
}

/** Extract the slug from `/demo/<one-segment>`; `null` for anything else (SAT-163). */
export function demoSlugFrom(pathname) {
  const key = normalizePath(pathname)
  const match = key.match(/^\/demo\/([^/]+)$/)
  return match ? match[1].toLowerCase() : null
}

function formatSlugLabel(slug) {
  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

/** Resolve SEO metadata for `/demo/:slug` pages so crawlers receive unique title, description, and canonical. */
export function resolveDemoSeo(pathname) {
  const slug = demoSlugFrom(pathname)
  if (!slug) return null

  const entry = DEMO_TEMPLATE_SEO[slug]
  const name = entry ? entry.name : formatSlugLabel(slug)
  const styleDesc = entry ? entry.style : 'modern dan responsif'
  const canonical = `${CANONICAL_ORIGIN}/demo/${encodeURIComponent(slug)}`
  const thumbKey = entry?.thumbSlug || ORIGINAL_SLUG_ALIASES[slug] || slug
  const ogImage = entry
    ? `${CANONICAL_ORIGIN}/assets/templates/${thumbKey}.webp`
    : DEFAULT_OG_IMAGE

  return {
    title: `Demo Undangan Digital ${name} - Satu Undangan`,
    description: truncateDescription(
      `Lihat pratinjau langsung template undangan pernikahan digital ${name} bergaya ${styleDesc}. Lengkap dengan RSVP, amplop digital, peta lokasi, dan coba edit gratis di Satu Undangan.`,
    ),
    canonical,
    ogImage,
    ogType: 'website',
    url: canonical,
  }
}

/** Same host -> backend-origin mapping already proven in functions/api/[[path]].js. */
export function backendOriginFor(hostname) {
  return hostname === 'dev.satuundangan.id'
    ? 'https://api-dev.satuundangan.id'
    : 'https://api.satuundangan.id'
}

/** Escape `& < > " '` used for raw HTML attributes injected in middleware. */
export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function stripHtml(value) {
  if (!value) return ''
  return String(value).replace(HTML_TAG_RE, '')
}

function truncateDescription(text, maxLength = MAX_DESCRIPTION_LENGTH) {
  if (!text) return ''
  const trimmed = String(text).trim()
  if (trimmed.length <= maxLength) return trimmed

  const limit = maxLength - 1
  const sliced = trimmed.slice(0, limit)
  const lastSpace = sliced.lastIndexOf(' ')
  const base = lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced
  return base.trimEnd() + '…'
}

/** Map an Article entity to the same SEO shape `resolveStaticSeo` returns. Never throws. */
export function seoFromArticle(article, pathname) {
  const safeArticle = applyArticleSeoOverrides(article || {})
  const normalizedPath = normalizePath(pathname)
  const derivedCanonical = CANONICAL_ORIGIN + normalizedPath
  const blogDefaults = STATIC_ROUTE_SEO['/blog']

  const title = safeArticle.metaTitle || safeArticle.title || blogDefaults.title
  const rawDescription =
    safeArticle.metaDescription || stripHtml(safeArticle.excerpt) || blogDefaults.description
  const description = truncateDescription(rawDescription)
  const ogImage = safeArticle.ogImage || safeArticle.coverImage || DEFAULT_OG_IMAGE
  const canonical = safeArticle.canonicalUrl || derivedCanonical

  return {
    title,
    description,
    canonical,
    ogImage,
    ogType: 'article',
    url: derivedCanonical,
  }
}
