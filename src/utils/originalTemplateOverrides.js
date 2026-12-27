// Original IP-clean template metadata overrides & slug aliases (SAT-146).
// Primary technical slugs remain intact so existing active invitations and D1 IDs (36, 20, 17, 16)
// never break, while catalog/SEO/Studio show original names, descriptions, tags, and safe music.

export const ORIGINAL_SLUG_ALIASES = {
  'lentera-wisteria': 'demon-slayer',
  'desa-daun-senja': 'naruto',
  'pelayaran-berdua': 'one-piece',
  'komet-senja': 'kimi-no-na-wa',
}

export const ORIGINAL_TEMPLATE_OVERRIDES = {
  'demon-slayer': {
    name: 'Lentera Wisteria',
    defaultMusic: 'wedding-sacred-ceremony.mp3',
    description:
      'Undangan ilustrasi malam festival Jepang bernuansa bunga wisteria ungu, lentera hangat, dan partikel cahaya keemasan.',
    tags: ['anime', 'jepang', 'lentera', 'wisteria', 'festival malam', 'ilustrasi'],
  },
  naruto: {
    name: 'Desa Daun Senja',
    defaultMusic: 'wedding-instrumental-garden.mp3',
    description:
      'Desain ilustrasi desa pegunungan di kala senja dengan gulungan surat klasik dan dedaunan musim gugur yang hangat.',
    tags: ['anime', 'desa senja', 'gulungan surat', 'daun gugur', 'pegunungan', 'ilustrasi'],
  },
  'one-piece': {
    name: 'Pelayaran Berdua',
    defaultMusic: 'wedding-acoustic-morning.mp3',
    description:
      'Desain petualangan samudra bergaya peta klasik, bahtera kayu, kompas pelayaran, dan tiket perjalanan cinta.',
    tags: ['anime', 'pelayaran', 'samudra', 'peta', 'petualangan', 'nautical'],
  },
  'kimi-no-na-wa': {
    name: 'Komet Senja',
    defaultMusic: 'wedding-romantic-aisle.mp3',
    description:
      'Desain langit senja sinematik bertema komet jatuh dan taburan bintang malam yang romantis.',
    tags: ['anime', 'komet', 'langit senja', 'celestial', 'bintang', 'romantis'],
  },
}

function normalizeSlug(slug) {
  const clean = String(slug || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
  return ORIGINAL_SLUG_ALIASES[clean] || clean
}

function applySingle(template) {
  if (!template || typeof template !== 'object') return template
  const canonicalSlug = normalizeSlug(template.slug)
  const override = ORIGINAL_TEMPLATE_OVERRIDES[canonicalSlug]
  if (!override) return template
  return {
    ...template,
    name: override.name,
    defaultMusic: override.defaultMusic,
    description: override.description,
    tags: [...override.tags],
  }
}

export function applyOriginalTemplateOverrides(payload) {
  if (!payload) return payload
  if (Array.isArray(payload)) {
    return payload.map(applySingle)
  }
  if (Array.isArray(payload.data)) {
    return { ...payload, data: payload.data.map(applySingle) }
  }
  if (Array.isArray(payload.items)) {
    return { ...payload, items: payload.items.map(applySingle) }
  }
  if (payload.slug) {
    return applySingle(payload)
  }
  return payload
}
