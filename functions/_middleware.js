// Root Cloudflare Pages middleware: wraps EVERY request, including `functions/api/*` and every
// static asset served from `dist/`. The short-circuits below (non-GET/HEAD, `shouldSkipSeo`,
// non-200 responses, non-HTML content-type) are load-bearing: regressing any of them either
// breaks the `/api/*` proxy or corrupts a non-HTML response.
//
// For `/` on production builds, `dist/index.html` carries `<div id="app" data-prerendered="true">`.
// For every other path (including `/:slug` public invitations, `/dashboard`, `/demo/:slug`), the
// middleware strips any prerendered homepage markup from `#app` (or replaces it with route-specific
// `CRAWLER_CONTENT`) so non-home pages never flash the landing page before Vue hydrates.
import {
  CANONICAL_ORIGIN,
  backendOriginFor,
  blogSlugFrom,
  buildBlogCrawlerHtml,
  buildBlogJsonLdHtml,
  buildThemeCrawlerHtml,
  buildThemeJsonLdHtml,
  demoSlugFrom,
  escapeHtml,
  resolveDemoSeo,
  resolveStaticSeo,
  resolveThemeAliasRedirect,
  resolveThemeSeo,
  seoFromArticle,
  shouldNoIndex,
  shouldSkipSeo,
  themeSlugFrom,
} from '../src/seo/seoRoutes.js'
import {
  applyArticleSeoOverrides,
  resolveLegacyBlogRedirect,
  stripDuplicateArticleSlugSuffix,
} from '../src/seo/articleOverrides.js'

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self' https://api.satuundangan.id https://*.midtrans.com https://*.veritrans.co.id; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://analytics.google.com https://stats.g.doubleclick.net https://*.g.doubleclick.net https://challenges.cloudflare.com https://static.cloudflareinsights.com https://*.cloudflareinsights.com https://app.midtrans.com https://app.sandbox.midtrans.com https://*.cloudfront.net https://*.midtrans.com https://*.veritrans.co.id https://unpkg.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com https://unpkg.com https://*.cloudfront.net; font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https://api.satuundangan.id https://api-js.mixpanel.com https://*.mixpanel.com https://*.google-analytics.com https://*.analytics.google.com https://analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net https://*.g.doubleclick.net https://challenges.cloudflare.com https://*.cloudflare.com https://*.cloudflareinsights.com https://*.midtrans.com https://*.veritrans.co.id https://*.cloudfront.net https://nominatim.openstreetmap.org; frame-src 'self' https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com https://maps.google.com https://www.google.com https://challenges.cloudflare.com https://*.midtrans.com https://*.veritrans.co.id; worker-src 'self' blob:; manifest-src 'self'; upgrade-insecure-requests",
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy':
    'camera=(self), microphone=(), geolocation=(), payment=(self "https://app.midtrans.com" "https://app.sandbox.midtrans.com")',
}

function addSecurityHeaders(response, extraHeaders = null) {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value)
  }
  if (extraHeaders) {
    for (const [name, value] of Object.entries(extraHeaders)) {
      headers.set(name, value)
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function decodeSlug(slug) {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

// `missing` is true only when the article lookup itself answers "not found". Timeouts, 5xx and any
// other 404 (unrouted path, edge error page) leave it false, so an outage can't 404 a live article.
async function fetchArticle(url, slug) {
  try {
    const res = await fetch(
      `${backendOriginFor(url.hostname)}/articles/${encodeURIComponent(decodeSlug(slug))}`,
      {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(2500),
      },
    )
    if (res.ok) return { article: await res.json(), missing: false }
    if (res.status === 404) {
      const { message } = await res.json()
      return { article: null, missing: String(message).startsWith('Article ') }
    }
  } catch {
    // fall through: unknown, not missing
  }
  return { article: null, missing: false }
}

function clearPrerenderedAppElement(el) {
  if (typeof el.removeAttribute === 'function') {
    el.removeAttribute('data-prerendered')
  }
  el.setInnerContent('', { html: true })
}

// Still the SPA shell, so the app renders its own "Artikel Tidak Ditemukan" screen.
function missingArticle(response) {
  return new HTMLRewriter()
    .on('#app', {
      element: (el) => clearPrerenderedAppElement(el),
    })
    .on('title', {
      element: (el) => el.setInnerContent('Artikel Tidak Ditemukan - Satu Undangan'),
    })
    .on('head', {
      element: (el) => el.append('<meta name="robots" content="noindex">', { html: true }),
    })
    .transform(new Response(response.body, { status: 404, headers: response.headers }))
}

function noIndexPage(response) {
  return new HTMLRewriter()
    .on('#app', {
      element: (el) => clearPrerenderedAppElement(el),
    })
    .on('head', {
      element: (el) =>
        el.append('<meta name="robots" content="noindex, nofollow">', { html: true }),
    })
    .transform(response)
}

function stripPrerenderedApp(response) {
  return new HTMLRewriter()
    .on('#app', {
      element: (el) => clearPrerenderedAppElement(el),
    })
    .transform(response)
}

const CRAWLER_CONTENT = {
  '/': `
    <main>
      <header>
        <p>Undangan Pernikahan Digital &amp; Wedding Hub</p>
        <h1>Rayakan hari bahagiamu dengan undangan berkelas.</h1>
        <p>Buat undangan digital, coba dan edit gratis, lalu bayar saat siap membagikannya kepada tamu.</p>
        <p><a href="/templates">Jelajahi katalog desain</a> · <a href="/wedding-planner">Coba Wedding Planner gratis</a></p>
      </header>
      <section>
        <h2>Semua alat untuk hari bahagia dalam kendalimu</h2>
        <p>Kelola undangan, RSVP, daftar tamu, amplop digital, dan persiapan acara dalam satu platform.</p>
      </section>
      <section>
        <h2>Pilih desain undangan pernikahan</h2>
        <p>Temukan tema adat Nusantara, minimalis, romantis, dan modern untuk acaramu.</p>
        <a href="/templates">Lihat katalog template</a>
      </section>
      <section>
        <h2>Rencanakan pernikahan dengan lebih rapi</h2>
        <p>Gunakan kalkulator anggaran dan checklist persiapan untuk mencatat kebutuhan pernikahan.</p>
        <a href="/wedding-planner">Buka Wedding Planner</a>
      </section>
    </main>`,
  '/templates': `
    <main>
      <header>
        <h1>Katalog Template Undangan Digital</h1>
        <p>Jelajahi desain undangan pernikahan digital, dari tema adat Nusantara hingga gaya modern dan minimalis.</p>
      </header>
      <section>
        <h2>Temukan desain yang sesuai dengan acaramu</h2>
        <p>Pilih tema berdasarkan gaya, warna, dan suasana pernikahan. Setiap desain dapat dicoba sebelum kamu memutuskan untuk membagikan undangan.</p>
        <ul><li>Adat dan budaya</li><li>Elegan dan mewah</li><li>Romantis dan dreamy</li><li>Anime dan pop culture</li><li>Minimalis dan modern</li></ul>
      </section>
      <p><a href="/create">Coba dan edit undangan</a> · <a href="/wedding-planner">Buka Wedding Planner gratis</a></p>
    </main>`,
  '/wedding-planner': `
    <main>
      <header>
        <h1>Wedding Planner dan Kalkulator Budget Pernikahan</h1>
        <p>Atur target anggaran, catat estimasi biaya, dan tandai checklist persiapan pernikahan tanpa perlu follow atau membagikan link.</p>
        <p>Draft awal tersimpan di browser ini. Masuk atau buat akun untuk menyinkronkan data dan memakai fitur vendor serta rundown.</p>
        <a href="/planner">Coba kalkulator dan checklist gratis</a>
      </header>
      <section>
        <h2>Kalkulator anggaran pernikahan</h2>
        <p>Catat estimasi biaya venue, katering, busana, dokumentasi, dan kebutuhan lainnya. Bandingkan totalnya dengan target budget.</p>
      </section>
      <section>
        <h2>Checklist persiapan pernikahan</h2>
        <p>Pantau langkah persiapan dari penentuan konsep dan tanggal sampai konfirmasi acara menjelang hari H.</p>
      </section>
    </main>`,
  '/tools/kalkulator-weton': `
    <main>
      <header>
        <h1>Kalkulator Weton Jodoh Primbon Jawa Online Gratis</h1>
        <p>Hitung kecocokan weton jodoh berdasarkan tanggal lahir dan neptu Hari (Saptawara) serta Pasaran (Pancawara) menurut Primbon Jawa, lengkap dengan contoh hitungan dan panduan 8 kategori hasil.</p>
      </header>
      <section>
        <h2>Cara Menghitung Neptu Weton Jodoh (Dibagi 8)</h2>
        <p>Jumlahkan neptu hari dan pasaran kedua calon pengantin, lalu ambil sisa pembagian 8 untuk membaca kategori Primbon: Pegat (1), Ratu (2), Jodoh (3), Topo (4), Tinari (5), Padu (6), Sujanan (7), dan Pesthi (8).</p>
      </section>
      <p><a href="/tema/undangan-digital-adat-jawa">Lihat template undangan adat Jawa</a> · <a href="/tools/love-calculator">Cek kecocokan nama dan zodiak</a></p>
    </main>`,
  '/tools/love-calculator': `
    <main>
      <header>
        <h1>Kalkulator Kecocokan Cinta, Nama &amp; Zodiak</h1>
        <p>Hitung kecocokan nama, zodiak, dan weton jodoh pasangan secara gratis langsung dari browser.</p>
      </header>
      <p><a href="/tools/kalkulator-weton">Buka Kalkulator Weton Jodoh Primbon Jawa</a> · <a href="/templates">Jelajahi desain undangan</a></p>
    </main>`,
}

function rewrite(response, seo, pathname, { crawlerHtml = '', extraHeadHtml = '' } = {}) {
  const crawlerContent = crawlerHtml || CRAWLER_CONTENT[pathname]
  return new HTMLRewriter()
    .on('#app', {
      element: (el) => {
        const isPrerendered =
          typeof el.getAttribute === 'function' && el.getAttribute('data-prerendered') === 'true'
        if (pathname === '/') {
          if (!isPrerendered && crawlerContent) {
            el.setInnerContent(crawlerContent, { html: true })
          }
          return
        }
        if (typeof el.removeAttribute === 'function') {
          el.removeAttribute('data-prerendered')
        }
        if (crawlerContent) {
          el.setInnerContent(crawlerContent, { html: true })
        } else {
          el.setInnerContent('', { html: true })
        }
      },
    })
    .on('title', {
      element: (el) => el.setInnerContent(seo.title),
    })
    .on('meta[name="description"]', {
      element: (el) => el.setAttribute('content', seo.description),
    })
    .on('meta[property="og:title"]', {
      element: (el) => el.setAttribute('content', seo.title),
    })
    .on('meta[property="og:description"]', {
      element: (el) => el.setAttribute('content', seo.description),
    })
    .on('meta[property="og:image"]', {
      element: (el) => el.setAttribute('content', seo.ogImage),
    })
    .on('meta[property="og:url"]', {
      element: (el) => el.setAttribute('content', seo.url),
    })
    .on('meta[property="og:type"]', {
      element: (el) => el.setAttribute('content', seo.ogType),
    })
    .on('meta[property="twitter:title"]', {
      element: (el) => el.setAttribute('content', seo.title),
    })
    .on('meta[name="twitter:title"]', {
      element: (el) => el.setAttribute('content', seo.title),
    })
    .on('meta[property="twitter:description"]', {
      element: (el) => el.setAttribute('content', seo.description),
    })
    .on('meta[name="twitter:description"]', {
      element: (el) => el.setAttribute('content', seo.description),
    })
    .on('meta[property="twitter:image"]', {
      element: (el) => el.setAttribute('content', seo.ogImage),
    })
    .on('meta[name="twitter:image"]', {
      element: (el) => el.setAttribute('content', seo.ogImage),
    })
    .on('meta[property="twitter:url"]', {
      element: (el) => el.setAttribute('content', seo.url),
    })
    .on('meta[name="twitter:url"]', {
      element: (el) => el.setAttribute('content', seo.url),
    })
    .on('head', {
      element: (el) =>
        el.append(`<link rel="canonical" href="${escapeHtml(seo.canonical)}">${extraHeadHtml}`, {
          html: true,
        }),
    })
    .transform(response)
}

export async function onRequest(context) {
  const { request, next } = context
  const url = new URL(request.url)

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return addSecurityHeaders(await next())
  }
  if (url.hostname === 'satuundangan.id') {
    url.protocol = 'https:'
    url.hostname = 'www.satuundangan.id'
    return addSecurityHeaders(Response.redirect(url.toString(), 301))
  }

  // A missing hashed asset falls back to index.html with 200. Under /assets/* that response would
  // be cached as immutable and break the site, so answer 404 and keep it out of every cache.
  if (url.pathname.startsWith('/assets/')) {
    const asset = await next()
    if ((asset.headers.get('content-type') || '').includes('text/html')) {
      return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
    }
    return addSecurityHeaders(asset)
  }

  if (shouldSkipSeo(url.pathname)) return addSecurityHeaders(await next())

  const response = await next()

  if (response.status !== 200) return addSecurityHeaders(response)
  if (!(response.headers.get('content-type') || '').includes('text/html')) {
    return addSecurityHeaders(response)
  }

  // Private app routes & ?login=true / ?redirect=... URLs must be noindex (SAT-160).
  if (shouldNoIndex(url.pathname, url.searchParams)) {
    return addSecurityHeaders(noIndexPage(response), {
      'X-Robots-Tag': 'noindex, nofollow',
    })
  }

  const slug = blogSlugFrom(url.pathname)
  const themeSlug = themeSlugFrom(url.pathname)
  const demoSlug = demoSlugFrom(url.pathname)
  let seo
  let crawlerHtml = ''
  let extraHeadHtml = ''
  if (slug) {
    const decodedSlug = decodeSlug(slug)
    const legacyTarget = resolveLegacyBlogRedirect(decodedSlug)
    if (legacyTarget) {
      return addSecurityHeaders(Response.redirect(`${CANONICAL_ORIGIN}${legacyTarget}`, 301))
    }

    const { article, missing } = await fetchArticle(url, slug)
    if (missing) {
      const baseSlug = stripDuplicateArticleSlugSuffix(decodedSlug)
      if (baseSlug) {
        const baseCheck = await fetchArticle(url, baseSlug)
        if (baseCheck.article && !baseCheck.missing) {
          return addSecurityHeaders(
            Response.redirect(`${CANONICAL_ORIGIN}/blog/${encodeURIComponent(baseSlug)}`, 301),
          )
        }
      }
      return addSecurityHeaders(missingArticle(response))
    }
    if (article) {
      const hydrated = applyArticleSeoOverrides(article)
      seo = seoFromArticle(hydrated, url.pathname)
      crawlerHtml = buildBlogCrawlerHtml(hydrated)
      extraHeadHtml = buildBlogJsonLdHtml(hydrated, url.pathname)
    } else {
      seo = resolveStaticSeo('/blog')
      seo = {
        ...seo,
        canonical: CANONICAL_ORIGIN + url.pathname,
        url: CANONICAL_ORIGIN + url.pathname,
      }
    }
  } else if (themeSlug) {
    const aliasTarget = resolveThemeAliasRedirect(url.pathname)
    if (aliasTarget) {
      return addSecurityHeaders(Response.redirect(`${CANONICAL_ORIGIN}${aliasTarget}`, 301))
    }
    seo = resolveThemeSeo(url.pathname)
    if (seo) {
      crawlerHtml = buildThemeCrawlerHtml(themeSlug)
      extraHeadHtml = buildThemeJsonLdHtml(themeSlug)
    }
  } else if (demoSlug) {
    seo = resolveDemoSeo(url.pathname)
  } else {
    seo = resolveStaticSeo(url.pathname)
  }

  const seoPath = url.pathname.replace(/\/+$/, '') || '/'
  if (!seo) {
    // Public guest invitations (/:slug) or unknown routes: clear any prerendered homepage HTML
    // so they never flash the landing page before Vue mounts (SAT-148).
    return addSecurityHeaders(seoPath === '/' ? response : stripPrerenderedApp(response))
  }

  return addSecurityHeaders(rewrite(response, seo, seoPath, { crawlerHtml, extraHeadHtml }))
}
