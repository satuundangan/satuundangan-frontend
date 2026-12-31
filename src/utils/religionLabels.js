/**
 * Shared religion-aware labels and invitation display normalizers.
 * Ensures non-Muslim invitations (Katolik, Kristen, Hindu, Buddha, Umum)
 * render appropriate wedding wording across Live Screen, Memory Wall,
 * Guestbook / Standee QR, and WhatsApp distribution.
 */

export function normalizeReligionKey(religion) {
  const raw = String(religion || '').trim().toLowerCase()
  if (!raw) return ''
  if (raw === 'buddha') return 'budha'
  return raw
}

export function flattenInvitationData(raw) {
  if (!raw || typeof raw !== 'object') return {}
  let contentObj = {}
  if (typeof raw.content === 'string') {
    try {
      const parsed = JSON.parse(raw.content)
      if (parsed && typeof parsed === 'object') contentObj = parsed
    } catch {
      contentObj = {}
    }
  } else if (raw.content && typeof raw.content === 'object') {
    contentObj = raw.content
  }

  const merged = { ...raw }
  for (const [key, value] of Object.entries(contentObj)) {
    if (value !== undefined && value !== null && value !== '') {
      merged[key] = value
    } else if (!(key in merged)) {
      merged[key] = value
    }
  }
  return merged
}

export function extractInvitationReligion(inv) {
  const flat = flattenInvitationData(inv)
  return normalizeReligionKey(flat.religion)
}

export function formatCoupleDisplayName(inv, fallback = 'Mempelai') {
  const flat = flattenInvitationData(inv)
  const coupleName = String(flat.coupleName || flat.couple_name || '').trim()
  if (coupleName) return coupleName

  const groom = String(flat.groomName || flat.groom_name || '').trim()
  const bride = String(flat.brideName || flat.bride_name || '').trim()
  if (groom && bride) return `${groom} & ${bride}`
  if (groom || bride) return groom || bride

  const title = String(flat.title || '').trim()
  if (title) return title

  return fallback
}

export function getLiveScreenBadgeLabel(religion) {
  const key = normalizeReligionKey(religion)
  switch (key) {
    case 'islam':
      return "Walimatul 'Ursy"
    case 'katolik':
      return 'Sakramen Perkawinan'
    case 'kristen':
      return 'Pemberkatan Pernikahan'
    case 'hindu':
      return 'Pawiwahan'
    case 'budha':
      return 'Pemberkatan Pernikahan'
    default:
      return 'Resepsi Pernikahan'
  }
}

export function getCeremonyLabel(religion) {
  const key = normalizeReligionKey(religion)
  if (key === 'katolik' || key === 'kristen') return 'Pemberkatan Nikah'
  if (key === 'hindu') return 'Upacara Pawiwahan'
  if (key && key !== 'islam') return 'Upacara Pernikahan'
  return 'Akad Nikah'
}

export function getShortCeremonyLabel(religion) {
  const key = normalizeReligionKey(religion)
  if (key === 'katolik' || key === 'kristen') return 'Pemberkatan'
  if (key === 'hindu') return 'Pawiwahan'
  if (key && key !== 'islam') return 'Upacara'
  return 'Akad'
}

export function getDefaultSessions(religion) {
  return [getCeremonyLabel(religion), 'Resepsi Sesi 1', 'Resepsi Sesi 2']
}

export function getSessionSuggestions(religion) {
  const short = getShortCeremonyLabel(religion)
  return ['Sesi 1', 'Sesi 2', short, `${short} & Resepsi 1`]
}

export function getDefaultWhatsappPresetId(religion) {
  const key = normalizeReligionKey(religion)
  if (!key || key === 'islam') return 'formal-islami'
  return 'adat-sopan'
}
