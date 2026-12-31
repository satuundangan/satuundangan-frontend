import { apiFetch } from './client'
import { compressImageForUpload } from './file'

// Batas foto asli sebelum dikompres di browser
export const GUEST_PHOTO_MAX_SOURCE_MB = 25
export const GUEST_PHOTO_UNREADABLE_MESSAGE =
  'Foto ini tidak bisa dibaca browser Anda. Coba pilih foto JPG atau PNG, atau ambil foto baru lewat kamera.'

export const GUEST_PHOTO_HEIC_FAILED_MESSAGE =
  'Foto HEIC gagal disiapkan. Periksa koneksi internet lalu coba lagi, atau pilih foto JPG.'

// Batas upload di API Worker (guest-photos.service.ts)
const GUEST_PHOTO_MAX_UPLOAD_BYTES = 15 * 1024 * 1024

const HEIC_CONVERT_TIMEOUT_MS = 60000
const HEIC_BRANDS = ['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1']

/** Cek isi file, bukan nama/tipe: Android sering mengirim HEIC tanpa tipe atau berakhiran .jpg */
export async function isHeicPhoto(file) {
  const header = new TextDecoder('latin1').decode(await file.slice(0, 12).arrayBuffer())
  return header.slice(4, 8) === 'ftyp' && HEIC_BRANDS.includes(header.slice(8, 12))
}

/**
 * Ubah HEIC ke JPEG untuk browser yang tidak bisa membukanya (selain Safari).
 * Decoder-nya besar, jadi baru diunduh saat dibutuhkan.
 */
export async function convertHeicPhoto(file) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error('HEIC conversion timed out')),
      HEIC_CONVERT_TIMEOUT_MS,
    )
  })
  try {
    const convert = import('heic-to/csp').then(({ heicTo }) =>
      heicTo({ blob: file, type: 'image/jpeg', quality: 0.9 }),
    )
    const blob = await Promise.race([convert, timeout])
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
  } finally {
    clearTimeout(timer)
  }
}

async function prepareGuestPhoto(file) {
  let prepared
  try {
    prepared = await compressImageForUpload(file, { webSafe: true })
  } catch {
    throw new Error(GUEST_PHOTO_UNREADABLE_MESSAGE)
  }
  if (prepared.size > GUEST_PHOTO_MAX_UPLOAD_BYTES) {
    throw new Error('Foto masih terlalu besar setelah dikompres. Silakan pilih foto lain.')
  }
  return prepared
}

/**
 * Public: Ambil info portal snap & galeri foto tamu yang disetujui
 */
export const getSnapPortalInfo = (slug) =>
  apiFetch(`/guest-photos/public/slug/${encodeURIComponent(slug)}`)

/**
 * Public: Ambil feed foto tamu untuk Live Screen / Proyektor
 */
export const getLiveGuestPhotos = (slug) =>
  apiFetch(`/guest-photos/live-feed/${encodeURIComponent(slug)}`)

/**
 * Public: Unggah foto candid tamu ke Memory Wall
 * @param {string} slug
 * @param {{ file: File, guestName?: string, caption?: string }} payload
 */
export const uploadGuestPhoto = async (slug, { file, guestName, caption }) => {
  const preparedFile = file instanceof File ? await prepareGuestPhoto(file) : file
  const formData = new FormData()
  formData.append('file', preparedFile, preparedFile?.name || 'guest-photo.webp')
  if (guestName?.trim()) formData.append('guestName', guestName.trim())
  if (caption?.trim()) formData.append('caption', caption.trim())

  return apiFetch(`/guest-photos/${encodeURIComponent(slug)}/upload`, {
    method: 'POST',
    body: formData,
  })
}

/**
 * Owner (JWT): Ambil semua foto tamu untuk moderasi di dashboard
 */
export const getOwnerGuestPhotos = (invitationId) =>
  apiFetch(`/guest-photos/invitation/${invitationId}`)

/**
 * Owner (JWT): Ubah status tampil/sembunyi foto di proyektor
 */
export const toggleGuestPhotoApproval = (id, isApproved) =>
  apiFetch(`/guest-photos/${id}/approve`, {
    method: 'PATCH',
    body: JSON.stringify({ isApproved }),
  })

/**
 * Owner (JWT): Hapus foto tamu secara permanen
 */
export const deleteGuestPhoto = (id) =>
  apiFetch(`/guest-photos/${id}`, {
    method: 'DELETE',
  })
