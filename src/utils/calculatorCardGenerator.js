/**
 * Shareable Result Card Generator & UTM URL Builder for Calculator Tools (SAT-155)
 * Generates high-resolution 1080x1350 PNG cards via native HTML5 Canvas (zero extra deps)
 * and canonical www.satuundangan.id URLs with UTM parameters.
 */

export const CANONICAL_HOST = 'https://www.satuundangan.id'

const PALETTES = {
  weton: {
    bgTop: '#FFFBF2',
    bgBottom: '#F5EAD6',
    cardBg: '#FFFFFF',
    border: '#D9C29C',
    accent: '#92400E',
    accentSoft: '#FEF3C7',
    accentText: '#78350F',
    ink: '#111315',
    muted: '#57534E',
    badgeLabel: 'KALKULATOR WETON JODOH PRIMBON JAWA',
    footerPath: 'www.satuundangan.id/tools/kalkulator-weton',
  },
  zodiac: {
    bgTop: '#F8FAFC',
    bgBottom: '#EEF2FF',
    cardBg: '#FFFFFF',
    border: '#C7D2FE',
    accent: '#3730A3',
    accentSoft: '#E0E7FF',
    accentText: '#312E81',
    ink: '#111315',
    muted: '#475569',
    badgeLabel: 'KOMPATIBILITAS ZODIAK PASANGAN',
    footerPath: 'www.satuundangan.id/tools/love-calculator',
  },
  name: {
    bgTop: '#FFFDF9',
    bgBottom: '#FFF1F2',
    cardBg: '#FFFFFF',
    border: '#FECDD3',
    accent: '#BE123C',
    accentSoft: '#FFE4E6',
    accentText: '#9F1239',
    ink: '#111315',
    muted: '#57534E',
    badgeLabel: 'KALKULATOR KECOCOKAN NAMA PASANGAN',
    footerPath: 'www.satuundangan.id/tools/love-calculator',
  },
}

/**
 * Build a canonical www.satuundangan.id URL with UTM params for calculator sharing.
 */
export function buildCalculatorShareUrl({
  type = 'name',
  channel = 'whatsapp',
  routePath = null,
} = {}) {
  const safeType = ['name', 'weton', 'zodiac'].includes(type) ? type : 'name'
  const path =
    routePath || (safeType === 'weton' ? '/tools/kalkulator-weton' : '/tools/love-calculator')
  const url = new URL(path, CANONICAL_HOST)
  url.searchParams.set('utm_source', 'calculator_share')
  url.searchParams.set('utm_medium', 'social_organic')
  url.searchParams.set('utm_campaign', `calc_${safeType}`)
  url.searchParams.set('utm_content', String(channel || 'whatsapp'))
  return url.toString()
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 4) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!words.length) return []

  const lines = []
  let line = words[0]
  for (let i = 1; i < words.length; i++) {
    const candidate = `${line} ${words[i]}`
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate
    } else {
      lines.push(line)
      line = words[i]
      if (lines.length === maxLines - 1) break
    }
  }
  lines.push(line)

  if (lines.length > maxLines) {
    return lines.slice(0, maxLines)
  }
  if (lines.length === maxLines) {
    const joined = lines.join(' ')
    if (joined.length < String(text || '').trim().length) {
      let last = lines[maxLines - 1]
      while (last.length > 3 && ctx.measureText(`${last}...`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd()
      }
      lines[maxLines - 1] = `${last}...`
    }
  }
  return lines
}

function slugifyFilenamePart(value) {
  return (
    String(value || 'pasangan')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'pasangan'
  )
}

/**
 * Renders a 1080x1350 editorial PNG card for WhatsApp & Instagram Story sharing.
 * Returns { blob, dataUrl, filename }.
 */
export async function generateCalculatorShareCard({
  type = 'name',
  coupleLabel = '',
  headline = '',
  scoreText = '',
  subLabel = '',
  quote = '',
  details = [],
} = {}) {
  const palette = PALETTES[type] || PALETTES.name
  const width = 1080
  const height = 1350

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Canvas 2D context is not available')
  }

  // Soft vertical background
  const grad = ctx.createLinearGradient(0, 0, 0, height)
  grad.addColorStop(0, palette.bgTop)
  grad.addColorStop(1, palette.bgBottom)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)

  // Outer editorial hairline frame
  ctx.strokeStyle = palette.border
  ctx.lineWidth = 2
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 40)
  ctx.stroke()

  // Top brand header
  ctx.fillStyle = palette.ink
  ctx.font = '700 28px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('SatuUndangan.id', width / 2, 128)

  // Category pill
  ctx.font = '700 20px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
  const pillText = palette.badgeLabel
  const pillWidth = Math.min(width - 180, ctx.measureText(pillText).width + 64)
  drawRoundedRect(ctx, (width - pillWidth) / 2, 158, pillWidth, 48, 24)
  ctx.fillStyle = palette.accentSoft
  ctx.fill()
  ctx.fillStyle = palette.accentText
  ctx.fillText(pillText, width / 2, 189)

  // Main white result card
  const cardX = 92
  const cardY = 248
  const cardW = width - 184
  const cardH = 852
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36)
  ctx.fillStyle = palette.cardBg
  ctx.fill()
  ctx.strokeStyle = palette.border
  ctx.lineWidth = 2
  ctx.stroke()

  // Couple names
  ctx.fillStyle = palette.ink
  ctx.font = '700 50px Georgia, "Playfair Display", serif'
  const coupleLines = wrapTextLines(ctx, coupleLabel || 'Pasangan Bahagia', cardW - 100, 2)
  let cursorY = cardY + 104
  for (const line of coupleLines) {
    ctx.fillText(line, width / 2, cursorY)
    cursorY += 62
  }

  // Big score / category showcase
  cursorY += 26
  const scoreBoxW = cardW - 140
  const scoreBoxH = 210
  drawRoundedRect(ctx, (width - scoreBoxW) / 2, cursorY, scoreBoxW, scoreBoxH, 28)
  ctx.fillStyle = palette.accentSoft
  ctx.fill()

  ctx.fillStyle = palette.accent
  ctx.font = '800 84px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
  ctx.fillText(scoreText || '100%', width / 2, cursorY + 106)

  ctx.fillStyle = palette.ink
  ctx.font = '700 32px Georgia, "Playfair Display", serif'
  const headlineLines = wrapTextLines(ctx, headline, scoreBoxW - 60, 2)
  ctx.fillText(headlineLines[0] || '', width / 2, cursorY + 162)

  cursorY += scoreBoxH + 44

  if (subLabel) {
    ctx.fillStyle = palette.muted
    ctx.font = '600 24px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
    const subLines = wrapTextLines(ctx, subLabel, cardW - 120, 2)
    for (const line of subLines) {
      ctx.fillText(line, width / 2, cursorY)
      cursorY += 34
    }
    cursorY += 10
  }

  // Optional 2-column detail pills (e.g. Neptu Pria & Wanita, or Zodiac 1 & 2)
  const validDetails = (details || []).filter((d) => d && d.label && d.value).slice(0, 2)
  if (validDetails.length) {
    const gap = 24
    const boxW = (cardW - 120 - gap) / 2
    const startX = cardX + 60
    validDetails.forEach((item, idx) => {
      const bx = startX + idx * (boxW + gap)
      drawRoundedRect(ctx, bx, cursorY, boxW, 108, 20)
      ctx.fillStyle = '#F8FAFC'
      ctx.fill()
      ctx.strokeStyle = '#E2E8F0'
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.fillStyle = palette.muted
      ctx.font = '600 20px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
      ctx.fillText(String(item.label).slice(0, 26), bx + boxW / 2, cursorY + 40)

      ctx.fillStyle = palette.ink
      ctx.font = '700 25px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
      ctx.fillText(String(item.value).slice(0, 26), bx + boxW / 2, cursorY + 78)
    })
    cursorY += 144
  }

  // Quote / advice
  if (quote) {
    ctx.fillStyle = palette.muted
    ctx.font = 'italic 26px Georgia, "Playfair Display", serif'
    const quoteLines = wrapTextLines(ctx, `"${quote}"`, cardW - 130, 4)
    for (const line of quoteLines) {
      ctx.fillText(line, width / 2, cursorY)
      cursorY += 38
    }
  }

  // Footer CTA
  ctx.fillStyle = palette.ink
  ctx.font = '700 26px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
  ctx.fillText('Coba desain undangan digital gratis, bayar hanya saat siap sebar.', width / 2, 1172)

  ctx.fillStyle = palette.accent
  ctx.font = '700 24px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
  ctx.fillText(palette.footerPath, width / 2, 1222)

  const filename = `hasil-${type}-${slugifyFilenamePart(coupleLabel)}.png`
  const dataUrl = canvas.toDataURL('image/png')
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))

  return { blob, dataUrl, filename }
}

/**
 * Triggers native Web Share API with the generated PNG file when supported on mobile,
 * or downloads the PNG file cleanly on desktop browsers.
 */
export async function shareOrDownloadCalculatorCard({ blob, dataUrl, filename, title, text, url }) {
  if (blob && typeof File !== 'undefined' && navigator?.share && navigator?.canShare) {
    try {
      const file = new File([blob], filename, { type: 'image/png' })
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title,
          text: `${text}\n${url}`,
        })
        return 'shared'
      }
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled'
      // Fall through to clean download
    }
  }

  const link = document.createElement('a')
  link.href = dataUrl || (blob ? URL.createObjectURL(blob) : '')
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  if (!dataUrl && link.href.startsWith('blob:')) {
    setTimeout(() => URL.revokeObjectURL(link.href), 1500)
  }
  return 'downloaded'
}
