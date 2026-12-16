const SECTION_ALIAS_MAP = {
  hero: ['hero', 'cover'],
  countdown: ['countdown', 'hitung-mundur'],
  quote: ['quote', 'pembuka', 'ayat'],
  couple: ['couple', 'mempelai', 'photoCouple'],
  event: ['event', 'event-details', 'map', 'acara', 'lokasi'],
  rundown: ['rundown', 'jadwal', 'acara', 'itinerary'],
  'love-story': ['love-story', 'story', 'cerita'],
  gallery: ['gallery', 'galeri', 'foto'],
  'dress-code': ['dress-code', 'dressCode'],
  'live-streaming': ['live-streaming', 'live-stream'],
  video: ['video', 'video-prewedding'],
  menu: ['menu', 'hidangan'],
  denah: ['denah', 'floor-plan'],
  rsvp: ['rsvp', 'konfirmasi'],
  wishes: ['wishes', 'guestbook', 'doa', 'ucapan'],
  gift: ['gift', 'digital-envelope', 'tanda-kasih', 'rek', 'hadiah'],
  'extended-family': ['extended-family', 'turut-mengundang', 'keluarga'],
  footer: ['footer', 'penutup'],
}

/**
 * Determine whether a section key is enabled for an invitation/template payload.
 * Supports string arrays (`selectedSections`), object arrays (`sections`), and Studio aliases.
 */
export function isSectionEnabled(data, key) {
  const sections = data?.selectedSections ?? data?.sections
  if (sections === undefined || sections === null) return true
  if (!Array.isArray(sections)) return true

  const aliases = SECTION_ALIAS_MAP[key] || [key]

  if (sections.length > 0 && typeof sections[0] === 'object') {
    const target = sections.find((s) => {
      const k = s?.key || s?.section?.key
      return k && aliases.includes(k)
    })
    if (target) return target.isEnabled !== false && target.is_enabled !== false
    return false
  }

  return aliases.some((a) => sections.includes(a))
}

/**
 * Keep built-in template blocks (e.g. hero countdown, quote) visible if the template
 * does not expose them as toggleable checkboxes in `data.sections`.
 */
export function isBuiltInOrEnabled(data, key) {
  const sections = data?.sections
  if (Array.isArray(sections) && sections.length > 0 && typeof sections[0] === 'object') {
    const aliases = SECTION_ALIAS_MAP[key] || [key]
    const target = sections.find((s) => {
      const k = s?.key || s?.section?.key
      return k && aliases.includes(k)
    })
    if (target) return target.isEnabled !== false && target.is_enabled !== false
    return true
  }
  return isSectionEnabled(data, key)
}

/**
 * Normalize extended family names from either `extendedFamily` array or `extendedFamilyText`.
 */
export function normalizeExtendedFamily(data) {
  if (Array.isArray(data?.extendedFamily) && data.extendedFamily.length > 0) {
    return data.extendedFamily
  }
  if (typeof data?.extendedFamilyText === 'string' && data.extendedFamilyText.trim()) {
    return data.extendedFamilyText
      .split(/,|\n/)
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

/**
 * Normalize field aliases sent by Studio Editor vs legacy template expectations
 * (`quote` <-> `quoteText`, `liveStreamingLink` <-> `liveStreamingUrl`, `extendedFamily`, `denah`).
 */
export function normalizeTemplateData(raw) {
  if (!raw || typeof raw !== 'object') return raw
  const quoteVal = raw.quoteText || raw.quote || ''
  const liveStreamVal = raw.liveStreamingLink || raw.liveStreamingUrl || ''
  const floorPlanVal = raw.floorPlanImageUrl || raw.denah || ''
  const extFam = normalizeExtendedFamily(raw)

  return {
    ...raw,
    ...(quoteVal ? { quote: quoteVal, quoteText: quoteVal } : {}),
    ...(liveStreamVal ? { liveStreamingLink: liveStreamVal, liveStreamingUrl: liveStreamVal } : {}),
    ...(floorPlanVal ? { floorPlanImageUrl: floorPlanVal, denah: floorPlanVal } : {}),
    ...(extFam.length ? { extendedFamily: extFam } : {}),
  }
}
