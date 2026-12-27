// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { onRequest } from '../../functions/_middleware.js'

const SHELL =
  '<html><head><title>Shell</title><meta name="description" content="shell"></head><body><div id="app"></div></body></html>'
const PRERENDERED_SHELL =
  '<html><head><title>Shell</title><meta name="description" content="shell"></head><body><div id="app" data-prerendered="true"><h1>Prerendered Home</h1></div></body></html>'

// Node has no HTMLRewriter. This stand-in applies what assertions read: #app innerHTML/attributes,
// <title> text, description content, and appended <head> tags.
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

const json = (status, body) => new Response(JSON.stringify(body), { status })
const notFoundFromApi = () =>
  json(404, { statusCode: 404, message: 'Article with slug hilang not found', error: 'Not Found' })

async function visit(path, { method = 'GET', shell = SHELL } = {}) {
  const res = await onRequest({
    request: new Request(`https://www.satuundangan.id${path}`, { method }),
    next: async () =>
      new Response(shell, { status: 200, headers: { 'content-type': 'text/html' } }),
  })
  return { status: res.status, headers: res.headers, html: await res.text() }
}

describe('middleware: /blog/:slug (SAT-153)', () => {
  let apiFetch

  beforeEach(() => {
    apiFetch = vi.fn()
    vi.stubGlobal('fetch', apiFetch)
    vi.stubGlobal('HTMLRewriter', FakeHTMLRewriter)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each(['GET', 'HEAD'])('answers %s for a deleted article with 404', async (method) => {
    apiFetch.mockResolvedValue(notFoundFromApi())

    const { status, headers } = await visit('/blog/hilang', { method })

    expect(status).toBe(404)
    expect(headers.get('X-Frame-Options')).toBe('SAMEORIGIN')
  })

  it('marks the 404 page noindex and gives it no canonical', async () => {
    apiFetch.mockResolvedValue(notFoundFromApi())

    const { html } = await visit('/blog/hilang')

    expect(html).toContain('<title>Artikel Tidak Ditemukan - Satu Undangan</title>')
    expect(html).toContain('<meta name="robots" content="noindex">')
    expect(html).not.toContain('rel="canonical"')
    expect(html).toContain('<div id="app">')
  })

  it('serves a published article with 200, its title and canonical', async () => {
    apiFetch.mockResolvedValue(json(200, { title: 'Judul Artikel' }))

    const { status, html } = await visit('/blog/ada')

    expect(status).toBe(200)
    expect(html).toContain('<title>Judul Artikel</title>')
    expect(html).toContain('href="https://www.satuundangan.id/blog/ada"')
  })

  it.each([
    ['API 500', () => Promise.resolve(json(500, { statusCode: 500, message: 'boom' }))],
    ['API 429', () => Promise.resolve(json(429, { statusCode: 429, message: 'slow down' }))],
    ['timeout', () => Promise.reject(new DOMException('timed out', 'TimeoutError'))],
    ['network error', () => Promise.reject(new TypeError('fetch failed'))],
    ['unreadable 200 body', () => Promise.resolve(new Response('<html>', { status: 200 }))],
    ['non-API 404 page', () => Promise.resolve(new Response('<html>nope', { status: 404 }))],
    [
      'unrouted API path',
      () => Promise.resolve(json(404, { statusCode: 404, message: 'Cannot GET /articles/ada' })),
    ],
  ])('keeps the page at 200 and indexable on %s', async (_label, respond) => {
    apiFetch.mockImplementation(respond)

    const { status, html } = await visit('/blog/ada')

    expect(status).toBe(200)
    expect(html).not.toContain('noindex')
    expect(html).toContain('href="https://www.satuundangan.id/blog/ada"')
  })

  it('does not double-encode an already encoded slug when asking the API', async () => {
    apiFetch.mockResolvedValue(json(200, { title: 'Judul' }))

    await visit('/blog/kopi%20pagi')

    expect(apiFetch.mock.calls[0][0]).toBe('https://api.satuundangan.id/articles/kopi%20pagi')
  })

  it('leaves the blog list alone', async () => {
    const { status, html } = await visit('/blog')

    expect(status).toBe(200)
    expect(apiFetch).not.toHaveBeenCalled()
    expect(html).toContain('href="https://www.satuundangan.id/blog"')
  })
})

describe('middleware: SAT-148 prerender strip, SAT-160 noindex, SAT-163 /demo/:slug, SAT-156 weton', () => {
  beforeEach(() => {
    vi.stubGlobal('HTMLRewriter', FakeHTMLRewriter)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('preserves prerendered #app on / and strips it on guest invitations and private routes (SAT-148)', async () => {
    const home = await visit('/', { shell: PRERENDERED_SHELL })
    expect(home.html).toContain('<h1>Prerendered Home</h1>')
    expect(home.html).toContain('href="https://www.satuundangan.id/"')

    const invite = await visit('/romeo-juliet', { shell: PRERENDERED_SHELL })
    expect(invite.status).toBe(200)
    expect(invite.html).not.toContain('Prerendered Home')
    expect(invite.html).toContain('<div id="app"></div>')
  })

  it.each([
    '/guests',
    '/settings',
    '/guestbook',
    '/dashboard',
    '/?login=true&redirect=%2Fdashboard',
  ])('injects noindex meta and X-Robots-Tag header on %s (SAT-160)', async (path) => {
    const { status, headers, html } = await visit(path, { shell: PRERENDERED_SHELL })

    expect(status).toBe(200)
    expect(headers.get('X-Robots-Tag')).toBe('noindex, nofollow')
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">')
    expect(html).not.toContain('rel="canonical"')
    expect(html).not.toContain('Prerendered Home')
  })

  it('injects unique title, description, and canonical on /demo/:slug (SAT-163, SAT-146)', async () => {
    const { status, html } = await visit('/demo/naruto', { shell: PRERENDERED_SHELL })

    expect(status).toBe(200)
    expect(html).toContain('<title>Demo Undangan Digital Desa Daun Senja - Satu Undangan</title>')
    expect(html).toContain('href="https://www.satuundangan.id/demo/naruto"')
    expect(html).not.toContain('Prerendered Home')
  })

  it('serves dedicated canonical and crawler content on /tools/kalkulator-weton (SAT-156)', async () => {
    const { status, html } = await visit('/tools/kalkulator-weton', { shell: PRERENDERED_SHELL })

    expect(status).toBe(200)
    expect(html).toContain('Kalkulator Weton Jodoh Primbon Jawa Online Gratis')
    expect(html).toContain('href="https://www.satuundangan.id/tools/kalkulator-weton"')
    expect(html).toContain('Cara Menghitung Neptu Weton Jodoh')
    expect(html).not.toContain('Prerendered Home')
  })
})
