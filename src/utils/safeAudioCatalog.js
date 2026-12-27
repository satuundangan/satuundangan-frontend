// Safe, royalty-free / classical / traditional public-domain audio catalog (SAT-145).
// Existing files under public/audio/ and cdn.satuundangan.id are intentionally kept untouched
// so already-published customer invitations never break or 404.

export const CURATED_SAFE_LOCAL_AUDIO = [
  {
    id: 'safe-wedding-acoustic-morning',
    title: 'Acoustic Morning Promise',
    category: 'acoustic',
    url: '/audio/wedding-acoustic-morning.mp3',
    licenseStatus: 'royalty_free',
  },
  {
    id: 'safe-wedding-romantic-aisle',
    title: 'Romantic Aisle Walk',
    category: 'romantic',
    url: '/audio/wedding-romantic-aisle.mp3',
    licenseStatus: 'royalty_free',
  },
  {
    id: 'safe-wedding-elegant-firstdance',
    title: 'Elegant First Dance',
    category: 'elegant',
    url: '/audio/wedding-elegant-firstdance.mp3',
    licenseStatus: 'royalty_free',
  },
  {
    id: 'safe-wedding-instrumental-garden',
    title: 'Garden Serenade Instrumental',
    category: 'instrumental',
    url: '/audio/wedding-instrumental-garden.mp3',
    licenseStatus: 'royalty_free',
  },
  {
    id: 'safe-wedding-sacred-ceremony',
    title: 'Sacred Ceremony Harmony',
    category: 'sacred',
    url: '/audio/wedding-sacred-ceremony.mp3',
    licenseStatus: 'royalty_free',
  },
  {
    id: 'safe-wedding-warm-reception',
    title: 'Warm Reception Glow',
    category: 'warm',
    url: '/audio/wedding-warm-reception.mp3',
    licenseStatus: 'royalty_free',
  },
  {
    id: 'safe-classical-canon-in-d',
    title: 'Pachelbel Canon in D (Klasik)',
    category: 'instrumental',
    url: '/audio/classical-canon-in-d.mp3',
    licenseStatus: 'public_domain',
  },
  {
    id: 'safe-classical-clair-de-lune',
    title: 'Debussy Clair de Lune (Klasik)',
    category: 'instrumental',
    url: '/audio/classical-clair-de-lune.ogg',
    licenseStatus: 'public_domain',
  },
  {
    id: 'safe-traditional-gamelan-jawa',
    title: 'Gending Gamelan Jawa Klasik',
    category: 'sacred',
    url: '/audio/traditional-gamelan-jawa.mp3',
    licenseStatus: 'public_domain',
  },
  {
    id: 'safe-traditional-degung-sunda',
    title: 'Kacapi Suling Degung Sunda',
    category: 'sacred',
    url: '/audio/traditional-degung-sunda.mp3',
    licenseStatus: 'public_domain',
  },
  {
    id: 'safe-traditional-gamelan-bali',
    title: 'Rindik & Gamelan Bali Klasik',
    category: 'sacred',
    url: '/audio/traditional-gamelan-bali.ogg',
    licenseStatus: 'public_domain',
  },
  {
    id: 'safe-gaming-8bit-chiptune',
    title: 'Pixel Adventure 8-Bit Chiptune',
    category: 'instrumental',
    url: '/audio/gaming-8bit-chiptune.mp3',
    licenseStatus: 'royalty_free',
  },
  {
    id: 'safe-romantic-piano',
    title: 'Soft Piano Romance',
    category: 'romantic',
    url: '/audio/romantic_music1.mp3',
    licenseStatus: 'royalty_free',
  },
]

const CURATED_SAFE_URLS = new Set(CURATED_SAFE_LOCAL_AUDIO.map((item) => item.url))

const COMMERCIAL_BLOCK_RE =
  /official\s*(music|lyric)?\s*video|video\s*clip|\blyrics?\b|karaoke|bruno\s*mars|ed\s*sheeran|john\s*legend|shane\s*filan|westlife|christina\s*perri|kahitna|maliq|sheila\s*on\s*7|payung\s*teduh|radwimps|sparkle|kimi\s*no\s*na\s*wa|konoha|naruto|luffy|one\s*piece|carpenters|maroon\s*5|frank\s*sinatra|nat\s*king\s*cole|shania\s*twain|stephen\s*sanchez|jason\s*mraz|virgoun|sherina|isyana|yovie|andra|ari\s*lasso|anji|\bnaff\b|rizky|raim\s*laode|komang|maudy\s*ayunda|leehi|jimin|zayn|aladdin|tangled|cinderella|yiruma|elvis\s*presley|andre\s*rieu|emma\s*smith|cassandra|kusuma\s*wijaya|trap\s*remix|lofi\s*edit|la\s*vie\s*en\s*rose|kiss\s*the\s*rain|a\s*whole\s*new\s*world|beautiful\s*in\s*white|somewhere\s*over\s*the\s*rainbow/i

const SAFE_LICENSE_STATUSES = new Set(['royalty_free', 'public_domain', 'licensed'])

const SAFE_PUBLIC_DOMAIN_ALLOW_RE =
  /\b(davejf|bridal\s*chorus|wagner|mendelssohn|pachelbel|canon\s*in\s*d|clair\s*de\s*lune|puspowarno|sarwo\s*laras|zenji)\b/i

export function normalizeAudioTitle(title = '') {
  return String(title || '')
    .replace(/â§¹â§¹|⧹⧹/g, '-')
    .replace(/ï¼š|：/g, ':')
    .replace(/â€œ|ï¼‚|＂/g, '"')
    .replace(/â€“|–/g, '-')
    .replace(/â€™/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function isSafePublicAudioTrack(track) {
  if (!track || !track.url) return false
  const url = String(track.url).trim()
  const title = normalizeAudioTitle(track.title || '')
  const haystack = `${title} ${url}`

  if (COMMERCIAL_BLOCK_RE.test(haystack)) {
    return false
  }
  if (CURATED_SAFE_URLS.has(url)) {
    return true
  }
  const licenseStatus = String(track.licenseStatus || '').trim().toLowerCase()
  if (SAFE_LICENSE_STATUSES.has(licenseStatus)) {
    return true
  }
  return SAFE_PUBLIC_DOMAIN_ALLOW_RE.test(haystack)
}

export function buildSafePublicAudioList(apiItems = []) {
  const result = []
  const seenUrls = new Set()

  for (const item of CURATED_SAFE_LOCAL_AUDIO) {
    if (!seenUrls.has(item.url)) {
      seenUrls.add(item.url)
      result.push({ ...item })
    }
  }

  const list = Array.isArray(apiItems) ? apiItems : []
  for (const raw of list) {
    if (!isSafePublicAudioTrack(raw)) continue
    const url = String(raw.url).trim()
    if (seenUrls.has(url)) continue
    seenUrls.add(url)
    result.push({
      ...raw,
      title: normalizeAudioTitle(raw.title || 'Musik Instrumental Pernikahan'),
      category: String(raw.category || 'instrumental').trim().toLowerCase(),
    })
  }

  return result
}
