// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { onRequest } from '../../functions/_middleware.js'

const SHELL =
  '<html><head><title>Shell</title><meta name="description" content="shell"></head><body><div id="app"></div></body></html>'

// Node has no HTMLRewriter. This stand-in applies only what the assertions read: the <title>
// text and whatever gets appended to <head>.
class FakeHTMLRewriter {
  handlers = {}

  on(selector, handler) {
    this.handlers[selector] = handler
    return this
  }

  transform(response) {
    let title
    let head = ''
    this.handlers.title?.element({ setInnerContent: (value) => (title = value) })
    this.handlers.head?.element({ append: (value) => (head += value) })

    const body = new ReadableStream({
      start: async (controller) => {
        let html = await response.text()
        if (title) html = html.replace(/<title>.*<\/title>/, `<title>${title}</title>`)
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

async function visit(path, { method = 'GET' } = {}) {
  const res = await onRequest({
    request: new Request(`https://www.satuundangan.id${path}`, { method }),
    next: async () =>
      new Response(SHELL, { status: 200, headers: { 'content-type': 'text/html' } }),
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
    // still the SPA shell, so the app can render its own not-found screen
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
