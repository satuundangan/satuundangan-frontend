import slugify from 'slugify'

const clean = (value) => String(value ?? '').trim()
const normalize = (value) => clean(value).toLowerCase().replace(/\s+/g, ' ')

function contentText(content) {
  const html = String(content ?? '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<!--([\s\S]*?)-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
  const decoded =
    typeof DOMParser !== 'undefined'
      ? new DOMParser().parseFromString(html, 'text/html').body.textContent
      : html.replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&')
  return normalize(decoded)
}

/** A shared content checklist; this measures completeness, not search ranking. */
export function getArticleSeoChecklist(article = {}) {
  const keyword = normalize(article.focusKeyword)
  const metaTitle = clean(article.metaTitle)
  const metaDescription = clean(article.metaDescription)
  const content = contentText(article.content)
  const keywordSlug = slugify(keyword, { lower: true, strict: true })
  const matches = (value) => Boolean(keyword) && normalize(value).includes(keyword)

  return [
    { id: 'keyword', label: 'Focus keyword diisi', passed: Boolean(keyword) },
    {
      id: 'meta-title',
      label: 'Meta title diisi (30–70 karakter)',
      passed: metaTitle.length >= 30 && metaTitle.length <= 70,
    },
    {
      id: 'meta-description',
      label: 'Meta description diisi (80–160 karakter)',
      passed: metaDescription.length >= 80 && metaDescription.length <= 160,
    },
    { id: 'excerpt', label: 'Excerpt / ringkasan diisi', passed: Boolean(clean(article.excerpt)) },
    {
      id: 'image',
      label: 'Cover image atau OG image diisi',
      passed: Boolean(clean(article.coverImage) || clean(article.ogImage)),
    },
    { id: 'keyword-title', label: 'Keyword ada di meta title', passed: matches(metaTitle) },
    {
      id: 'keyword-description',
      label: 'Keyword ada di meta description',
      passed: matches(metaDescription),
    },
    {
      id: 'keyword-slug',
      label: 'Slug mengandung keyword',
      passed: Boolean(keywordSlug) && normalize(article.slug).includes(keywordSlug),
    },
    {
      id: 'content-length',
      label: 'Konten minimal 300 kata',
      passed: Boolean(content) && content.split(/\s+/).length >= 300,
    },
    { id: 'keyword-content', label: 'Keyword ada di konten', passed: matches(content) },
  ]
}

export function getArticleSeoScore(article) {
  const checks = getArticleSeoChecklist(article)
  return Math.round((checks.filter((check) => check.passed).length / checks.length) * 100)
}

export function parseArticleFaqs(faqs) {
  if (!faqs) return []
  if (Array.isArray(faqs)) return faqs
  if (typeof faqs === 'string') {
    try {
      const parsed = JSON.parse(faqs)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

export function buildArticleFaqSchema(faqs = []) {
  const list = parseArticleFaqs(faqs)
  const validFaqs = list.filter(
    (faq) => faq && clean(faq.question) && clean(faq.answer)
  )
  if (validFaqs.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validFaqs.map((faq) => ({
      '@type': 'Question',
      name: clean(faq.question),
      acceptedAnswer: {
        '@type': 'Answer',
        text: clean(faq.answer),
      },
    })),
  }
}

const DUPLICATE_TOPIC_STOPWORDS = new Set([
  'dan',
  'di',
  'ke',
  'dari',
  'untuk',
  'yang',
  'pada',
  'dengan',
  'atau',
  'ini',
  'itu',
  'terbaru',
  'update',
  'panduan',
  'lengkap',
  'contoh',
  'cara',
  'tips',
  '2024',
  '2025',
  '2026',
  '2027',
])

const DUPLICATE_SUFFIX_RE = /-(?:terbaru-202\d|update-202\d|[2-9]|[1-9]\d)$/i

function normalizeBaseTopicSlug(value) {
  const baseSlug = slugify(String(value || ''), { lower: true, strict: true })
  return baseSlug.replace(DUPLICATE_SUFFIX_RE, '').replace(/-+$/, '')
}

function topicTokenSet(value) {
  const base = normalizeBaseTopicSlug(value)
  if (!base) return new Set()
  return new Set(
    base
      .split('-')
      .filter((tok) => tok.length >= 2 && !DUPLICATE_TOPIC_STOPWORDS.has(tok)),
  )
}

/**
 * Detect whether a candidate article title or slug duplicates an existing article topic (SAT-157).
 * Strips numeric/year duplicate suffixes and compares base slug + Jaccard token overlap.
 */
export function isDuplicateArticleTopic(candidate, existingArticles = [], threshold = 0.72) {
  const candidateBase = normalizeBaseTopicSlug(
    typeof candidate === 'string' ? candidate : candidate?.slug || candidate?.title || '',
  )
  const candidateTokens = topicTokenSet(
    typeof candidate === 'string' ? candidate : candidate?.title || candidate?.slug || '',
  )
  if (!candidateBase && candidateTokens.size === 0) {
    return { duplicate: false, match: null, score: 0 }
  }

  let best = { duplicate: false, match: null, score: 0 }
  for (const existing of existingArticles || []) {
    const existingBase = normalizeBaseTopicSlug(existing?.slug || existing?.title || '')
    if (candidateBase && existingBase && candidateBase === existingBase) {
      return { duplicate: true, match: existing, score: 1 }
    }
    const existingTokens = topicTokenSet(existing?.title || existing?.slug || '')
    if (candidateTokens.size === 0 || existingTokens.size === 0) continue
    let overlap = 0
    for (const tok of candidateTokens) {
      if (existingTokens.has(tok)) overlap += 1
    }
    const union = new Set([...candidateTokens, ...existingTokens]).size
    const score = union > 0 ? overlap / union : 0
    if (score > best.score) {
      best = { duplicate: score >= threshold, match: existing, score }
    }
  }
  return best
}
