import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { buildSafePublicAudioList, CURATED_SAFE_LOCAL_AUDIO, isSafePublicAudioTrack } from '@/utils/safeAudioCatalog'
import { applyOriginalTemplateOverrides } from '@/utils/originalTemplateOverrides'
import { resolveTemplateKey, templateComponentKeys } from '@/utils/templateRegistry'
import { isDuplicateArticleTopic } from '@/utils/articleSeo'
import { seoFromArticle, resolveThemeAliasRedirect, buildThemeCrawlerHtml, buildThemeJsonLdHtml } from '@/seo/seoRoutes'
import { applyArticleSeoOverrides } from '@/seo/articleOverrides'
import { THEME_SEO_DATA } from '@/utils/themeSeoData'
import { onRequest as middlewareOnRequest } from '../../functions/_middleware.js'
import { onRequest as sitemapOnRequest } from '../../functions/sitemap.xml.js'
import BlogContextualCta from '@/components/blog/BlogContextualCta.vue'
import DemonSlayerTemplate from '@/templates/demon-slayer.vue'
import NarutoTemplate from '@/templates/naruto.vue'
import OnePieceTemplate from '@/templates/one-piece.vue'

vi.mock('vue-toastification', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }),
}))

const PRERENDERED_SHELL =
  '<html><head><title>Shell</title><meta name="description" content="shell"></head><body><div id="app" data-prerendered="true"><h1>Prerendered Home</h1></div></body></html>'

class FakeHTMLRewriter {
  handlers = {}
  on(selector, handler) {
    this.handlers[selector] = handler
    return this
  }
  transform(response) {
    const body = new ReadableStream({
      start: async (controller) => {
        let html = await response.text()
        let title
        let description
        let head = ''

        const appMatch = html.match(/<div id="app"([^>]*)>([\s\S]*?)<\/div>/)
        if (this.handlers['#app'] && appMatch) {
          let attrs = appMatch[1] || ''
          let inner = appMatch[2] || ''
          this.handlers['#app'].element({
            getAttribute: (name) => {
              const m = attrs.match(new RegExp(`${name}="([^"]*)"`))
              return m ? m[1] : null
            },
            removeAttribute: (name) => {
              attrs = attrs.replace(new RegExp(`\\s*${name}="[^"]*"`), '')
            },
            setInnerContent: (value) => {
              inner = value
            },
          })
          html = html.replace(/<div id="app"[^>]*>[\s\S]*?<\/div>/, `<div id="app"${attrs}>${inner}</div>`)
        }

        this.handlers.title?.element({ setInnerContent: (value) => (title = value) })
        this.handlers['meta[name="description"]']?.element({
          setAttribute: (_attr, value) => (description = value),
        })
        this.handlers.head?.element({ append: (value) => (head += value) })

        if (title) html = html.replace(/<title>.*<\/title>/, `<title>${title}</title>`)
        if (description) {
          html = html.replace(
            /<meta name="description" content="[^"]*">/,
            `<meta name="description" content="${description}">`,
          )
        }
        html = html.replace('</head>', `${head}</head>`)
        controller.enqueue(new TextEncoder().encode(html))
        controller.close()
      },
    })
    return new Response(body, { status: response.status, headers: response.headers })
  }
}

describe('Sprint 3: SAT-145 Safe Audio Catalog', () => {
  it('blocks commercial pop/anime tracks and preserves safe local & classical public-domain tracks', () => {
    const rawApi = [
      { id: '1', title: 'Bruno Mars Marry You', category: 'warm', url: 'https://cdn.satuundangan.id/bruno.mp3' },
      { id: '2', title: 'Kahitna Soulmate (Official Lyric Video)', category: 'acoustic', url: 'https://cdn.satuundangan.id/kahitna.mp3' },
      { id: '3', title: 'Sparkle - Kimi no Na wa (RADWIMPS)', category: 'cinematic', url: 'https://cdn.satuundangan.id/kimi-no-na-wa-sparkle.mp3' },
      { id: '4', title: 'Luffy backsound instrumental', category: 'sacred', url: 'https://cdn.satuundangan.id/1783873118177-Luffy - One Piece.mp3' },
      { id: '5', title: "Carpenters - I Won't Last A Day", category: 'romantic', url: '/audio/carpenters-i-wont-last-a-day-without-you.mp3' },
      { id: '6', title: "Mendelssohn's Wedding March", category: 'sacred', url: 'https://cdn.satuundangan.id/mendelssohn.mp3' },
      { id: '7', title: 'Sarwo Laras Puspowarno', category: 'sacred', url: 'https://cdn.satuundangan.id/puspowarno.mp3' },
    ]

    expect(isSafePublicAudioTrack(rawApi[0])).toBe(false)
    expect(isSafePublicAudioTrack(rawApi[1])).toBe(false)
    expect(isSafePublicAudioTrack(rawApi[2])).toBe(false)
    expect(isSafePublicAudioTrack(rawApi[3])).toBe(false)
    expect(isSafePublicAudioTrack(rawApi[4])).toBe(false)
    expect(isSafePublicAudioTrack(rawApi[5])).toBe(true)

    const safe = buildSafePublicAudioList(rawApi)
    expect(safe.length).toBeGreaterThanOrEqual(CURATED_SAFE_LOCAL_AUDIO.length + 2)
    const serialized = JSON.stringify(safe)
    expect(serialized).not.toMatch(/bruno|kahitna|radwimps|sparkle|luffy|carpenters/i)
    expect(serialized).toContain('Mendelssohn')
    expect(serialized).toContain('Puspowarno')
  })
})

describe('Sprint 3: SAT-146 Original Anime Template Rebrand', () => {
  it('overrides API records cleanly and resolves both legacy and new alias slugs', () => {
    expect(templateComponentKeys).toHaveLength(38)
    expect(resolveTemplateKey('lentera-wisteria')).toBe('demon-slayer')
    expect(resolveTemplateKey('desa-daun-senja')).toBe('naruto')
    expect(resolveTemplateKey('pelayaran-berdua')).toBe('one-piece')
    expect(resolveTemplateKey('komet-senja')).toBe('kimi-no-na-wa')

    const overridden = applyOriginalTemplateOverrides([
      {
        id: 36,
        slug: 'demon-slayer',
        name: 'Demon Slayer Hinokami & Wisteria',
        description: 'Tanjiro & Nezuko',
        defaultMusic: 'wedding-instrumental-garden.mp3',
        tags: ['tanjiro'],
      },
      {
        id: 16,
        slug: 'kimi-no-na-wa',
        name: 'Kimi no Na wa',
        description: 'Your Name',
        defaultMusic: 'https://cdn.satuundangan.id/audio/kimi-no-na-wa-sparkle.mp3',
        tags: ['kimi no na wa'],
      },
    ])

    expect(overridden[0].name).toBe('Lentera Wisteria')
    expect(overridden[1].name).toBe('Komet Senja')
    expect(overridden[1].defaultMusic).toBe('wedding-romantic-aisle.mp3')
    expect(JSON.stringify(overridden)).not.toMatch(/tanjiro|nezuko|kimi no na wa|sparkle|demon slayer/i)
  })

  it('mounts rebranded SFCs without copyrighted IP copy or assets', () => {
    const ds = mount(DemonSlayerTemplate, { props: { data: { id: 'live-preview' } } })
    expect(ds.text()).not.toMatch(/Kisatsutai|Tanjiro|Kanao|Pemburu Iblis|Hinokami/i)

    const nr = mount(NarutoTemplate, { props: { data: { id: 'live-preview' } } })
    expect(nr.text()).not.toMatch(/Naruto|Hinata|Uzumaki|Hyuga|Konoha|Minato|Hiashi/i)

    const op = mount(OnePieceTemplate, { props: { data: { id: 'live-preview' } } })
    expect(op.text()).not.toMatch(/WANTED|Dead or Alive|Buronan|Luffy|Thousand Sunny/i)
    expect(op.html()).not.toContain('one-piece/thousand-sunny.png')
    expect(op.html()).not.toContain('one-piece/straw-hat.jpeg')
    expect(op.html()).toContain('original/kompas-pelayaran.svg')
  })
})

describe('Sprint 3: SAT-157, SAT-158, SAT-162 Middleware & Sitemap', () => {
  beforeEach(() => {
    vi.stubGlobal('HTMLRewriter', FakeHTMLRewriter)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    'urutan-prosesi-pernikahan-adat-jawa',
    'urutan-prosesi-pernikahan-adat-jawa-terbaru-2026',
    'urutan-prosesi-pernikahan-adat-jawa-2',
    'urutan-prosesi-pernikahan-adat-jawa-3',
    'urutan-prosesi-pernikahan-adat-jawa-4',
    'urutan-prosesi-pernikahan-adat-jawa-5',
  ])('redirects duplicate Jawa article /blog/%s with HTTP 301 (SAT-157)', async (slug) => {
    const res = await middlewareOnRequest({
      request: new Request(`https://www.satuundangan.id/blog/${slug}`),
      next: async () => new Response(PRERENDERED_SHELL, { status: 200, headers: { 'content-type': 'text/html' } }),
    })

    expect(res.status).toBe(301)
    expect(res.headers.get('location')).toBe(
      'https://www.satuundangan.id/blog/makna-filosofis-balangan-suruh-kacar-kucur-jawa-solo',
    )
  })

  it('auto-redirects -2 suffix slug to base slug when base exists (SAT-157)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url) => {
        if (String(url).endsWith('/articles/artikel-uji-2')) {
          return new Response(JSON.stringify({ message: 'Article with slug artikel-uji-2 not found' }), { status: 404 })
        }
        return new Response(JSON.stringify({ slug: 'artikel-uji', title: 'Artikel Uji' }), { status: 200 })
      }),
    )

    const res = await middlewareOnRequest({
      request: new Request('https://www.satuundangan.id/blog/artikel-uji-2'),
      next: async () => new Response(PRERENDERED_SHELL, { status: 200, headers: { 'content-type': 'text/html' } }),
    })

    expect(res.status).toBe(301)
    expect(res.headers.get('location')).toBe('https://www.satuundangan.id/blog/artikel-uji')
  })

  it('detects duplicate blog topics via isDuplicateArticleTopic (SAT-157)', () => {
    const existing = [
      { slug: 'urutan-prosesi-pernikahan-adat-jawa', title: 'Urutan Prosesi Pernikahan Adat Jawa' },
    ]
    expect(isDuplicateArticleTopic('urutan-prosesi-pernikahan-adat-jawa-3', existing).duplicate).toBe(true)
    expect(isDuplicateArticleTopic('Panduan Urutan Prosesi Pernikahan Adat Jawa Terbaru 2026', existing).duplicate).toBe(true)
    expect(isDuplicateArticleTopic('Tips Memilih Gedung Resepsi di Bandung', existing).duplicate).toBe(false)
  })

  it('301-redirects short /tema aliases and serves SSR HTML + FAQPage JSON-LD for Islami & niche themes (SAT-158, SAT-162)', async () => {
    expect(resolveThemeAliasRedirect('/tema/islami')).toBe('/tema/undangan-digital-islami')
    expect(resolveThemeAliasRedirect('/tema/jawa')).toBe('/tema/undangan-digital-adat-jawa')

    const redirectRes = await middlewareOnRequest({
      request: new Request('https://www.satuundangan.id/tema/islami'),
      next: async () => new Response(PRERENDERED_SHELL, { status: 200, headers: { 'content-type': 'text/html' } }),
    })
    expect(redirectRes.status).toBe(301)
    expect(redirectRes.headers.get('location')).toBe('https://www.satuundangan.id/tema/undangan-digital-islami')

    const islamiRes = await middlewareOnRequest({
      request: new Request('https://www.satuundangan.id/tema/undangan-digital-islami'),
      next: async () => new Response(PRERENDERED_SHELL, { status: 200, headers: { 'content-type': 'text/html' } }),
    })
    const islamiHtml = await islamiRes.text()
    expect(islamiRes.status).toBe(200)
    expect(islamiHtml).toContain('<h1>Undangan Digital Pernikahan Islami')
    expect(islamiHtml).toContain('"@type":"FAQPage"')
    expect(islamiHtml).toContain('"@type":"BreadcrumbList"')

    const newThemes = [
      'undangan-digital-game-pixel-retro',
      'undangan-digital-jepang-sakura',
      'undangan-digital-pop-culture-kreatif',
    ]
    for (const slug of newThemes) {
      expect(THEME_SEO_DATA[slug]).toBeTruthy()
      expect(buildThemeCrawlerHtml(slug)).toContain('<h1>')
      expect(buildThemeJsonLdHtml(slug)).toContain('FAQPage')
    }
  })

  it('merges all 17 theme hubs into sitemap.xml even when backend omits them (SAT-162)', async () => {
    const backendXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://www.satuundangan.id/</loc></url>\n</urlset>`
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(backendXml, { status: 200 })))
    const res = await sitemapOnRequest({
      request: new Request('https://www.satuundangan.id/sitemap.xml'),
    })
    const xml = await res.text()
    expect(Object.keys(THEME_SEO_DATA).length).toBeGreaterThanOrEqual(17)
    for (const slug of Object.keys(THEME_SEO_DATA)) {
      expect(xml).toContain(`<loc>https://www.satuundangan.id/tema/${slug}</loc>`)
    }
  })
})

describe('Sprint 3: SAT-159 & SAT-121 Blog CTR Overrides & Contextual CTAs', () => {
  it('applies rewritten high-CTR metadata for KUA and Lamaran articles (SAT-159)', () => {
    const kua = applyArticleSeoOverrides({
      slug: 'perbandingan-biaya-nikah-di-kua-vs-luar-kantor-penghulu',
      title: 'Old Title',
      metaDescription: 'Old Desc',
    })
    expect(kua.metaTitle).toContain('Rp0 vs Rp600.000')
    expect(kua.metaDescription).toContain('PP No. 59/2018')
    expect(kua.title).not.toContain('—')

    const lamaranSeo = seoFromArticle(
      { slug: 'contoh-susunan-acara-lamaran-dan-tunangan-keluarga-sederhana', title: 'Old' },
      '/blog/contoh-susunan-acara-lamaran-dan-tunangan-keluarga-sederhana',
    )
    expect(lamaranSeo.title).toContain('Rundown & Teks MC')
  })

  it('renders contextual /tema, 3 /demo links with utm_source=blog, and /wedding-planner CTA (SAT-121)', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/tema/:slug', component: { template: '<div />' } },
        { path: '/demo/:slug', component: { template: '<div />' } },
        { path: '/create', component: { template: '<div />' } },
        { path: '/wedding-planner', component: { template: '<div />' } },
        { path: '/tools/kalkulator-weton', component: { template: '<div />' } },
      ],
    })

    const wrapper = mount(BlogContextualCta, {
      global: { plugins: [router] },
      props: {
        article: {
          slug: 'perbandingan-biaya-nikah-di-kua-vs-luar-kantor-penghulu',
          title: 'Biaya Nikah di KUA vs Luar KUA 2026',
        },
      },
    })

    const html = wrapper.html()
    expect(html).toContain('/tema/undangan-digital-modern-minimalis')
    expect(html).toContain('/demo/light-modern')
    expect(html).toContain('/demo/editorial-magazine')
    expect(html).toContain('/demo/old-money-monogram')
    expect(html).toContain('utm_source=blog')
    expect(html).toContain('/wedding-planner')
    expect(html).toContain('Buka Kalkulator Budget KUA')
  })
})
