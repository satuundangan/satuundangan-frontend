/**
 * Prerender script for SEO (SAT-148)
 * Renders the landing page to static HTML so Google can index content without JS.
 * Marks #app with data-prerendered="true" so functions/_middleware.js keeps it on `/`
 * and strips it on every other SPA route.
 *
 * Usage: npm run prerender
 * Run after: npm run build
 */

import { chromium } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import { writeFileSync, readFileSync, readFile } from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '../dist')

const APP_DIV_RE = /<div id="app"[^>]*>[\s\S]*<\/div>(?=\s*<\/body>)/

async function prerender() {
  console.log('Starting prerender server...')

  const server = http.createServer((req, res) => {
    let urlPath = req.url.split('?')[0]
    if (urlPath === '/') urlPath = '/index.html'
    const filePath = path.join(distDir, urlPath)

    if (!filePath.startsWith(distDir)) {
      res.statusCode = 403
      res.end('Forbidden')
      return
    }

    readFile(filePath, (err, data) => {
      if (err) {
        readFile(path.join(distDir, 'index.html'), (errHtml, htmlData) => {
          if (errHtml) {
            res.statusCode = 404
            res.end('Not Found')
          } else {
            const cleanShell = htmlData
              .toString('utf-8')
              .replace(APP_DIV_RE, '<div id="app"></div>')
            res.setHeader('Content-Type', 'text/html')
            res.end(cleanShell)
          }
        })
        return
      }

      const ext = path.extname(filePath).toLowerCase()
      let contentType = 'text/plain'
      if (ext === '.html') {
        contentType = 'text/html'
        if (urlPath === '/index.html') {
          const cleanShell = data
            .toString('utf-8')
            .replace(APP_DIV_RE, '<div id="app"></div>')
          res.setHeader('Content-Type', contentType)
          res.end(cleanShell)
          return
        }
      }
      else if (ext === '.js') contentType = 'application/javascript'
      else if (ext === '.css') contentType = 'text/css'
      else if (ext === '.png') contentType = 'image/png'
      else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg'
      else if (ext === '.webp') contentType = 'image/webp'
      else if (ext === '.svg') contentType = 'image/svg+xml'
      else if (ext === '.json') contentType = 'application/json'

      res.setHeader('Content-Type', contentType)
      res.end(data)
    })
  })

  await new Promise((resolve) => server.listen(4174, resolve))

  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()

  // Intercept external API calls so CI builds never fail on CORS or slow network
  await page.route(/^https:\/\/api(?:-dev)?\.satuundangan\.id\/.*/, async (route) => {
    const reqUrl = route.request().url()
    if (reqUrl.includes('/articles')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ data: [], items: [] }),
      })
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify([]),
    })
  })

  console.log('Rendering / with reducedMotion=reduce ...')
  await page
    .goto('http://localhost:4174/', { waitUntil: 'networkidle', timeout: 15000 })
    .catch(() => {
      // networkidle may timeout if optional third-party fonts stay open
    })
  await page.waitForSelector('#app h1', { timeout: 10000 }).catch(() => {})
  await page.waitForTimeout(1500)

  const renderedAppHtml = await page.$eval('#app', (el) => el.innerHTML).catch(() => '')
  const hasHeading = /<h1[\s>]/i.test(renderedAppHtml)
  const originalHtml = readFileSync(path.join(distDir, 'index.html'), 'utf-8')

  if (renderedAppHtml && hasHeading) {
    const finalHtml = originalHtml.replace(
      APP_DIV_RE,
      `<div id="app" data-prerendered="true">${renderedAppHtml}</div>`,
    )
    if (!finalHtml.includes('data-prerendered="true"')) {
      throw new Error('Failed to inject prerendered #app into dist/index.html')
    }
    writeFileSync(path.join(distDir, 'index.html'), finalHtml)
    console.log(
      `Saved dist/index.html with prerendered #app content (${Math.round(finalHtml.length / 1024)}KB)`,
    )
  } else {
    console.warn('Prerender skipped injecting #app content (missing h1 or empty HTML)')
  }

  await context.close()
  await browser.close()
  await new Promise((resolve) => server.close(resolve))
  console.log('Prerender complete.')
}

prerender().catch((err) => {
  console.error('Prerender failed:', err)
  process.exit(1)
})
