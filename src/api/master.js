import { BASE_URL, apiFetch } from './client.js'
import { uploadFileApi } from './file.js'
import { buildSafePublicAudioList } from '../utils/safeAudioCatalog.js'

function withParams(path, params = {}) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    searchParams.append(key, value)
  })
  const query = searchParams.toString()
  return query ? `${path}?${query}` : path
}

// Audio Tracks (SAT-145: filter public selectable library to safe tracks only; admin stays raw)
export const fetchPublicAudio = async () => {
  try {
    const res = await apiFetch('/audio')
    const list = Array.isArray(res) ? res : res?.data || []
    return buildSafePublicAudioList(list)
  } catch {
    return buildSafePublicAudioList([])
  }
}
export const fetchAdminAudio = (params) => apiFetch(withParams('/admin/audio', params))
export const createAdminAudio = (payload) =>
  apiFetch('/admin/audio', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
export const uploadAdminAudio = async (file, payload = {}) => {
  const token = localStorage.getItem('token')
  const formData = new FormData()
  formData.append('file', file)
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value)
    }
  })

  const res = await fetch(`${BASE_URL}/admin/audio/upload`, {
    method: 'POST',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Upload audio failed' }))
    if (res.status === 404 || res.status === 405) {
      const upload = await uploadFileApi(file)
      return createAdminAudio({
        title: payload.title,
        category: payload.category,
        url: upload.fileUrl,
        source: payload.source,
        credit: payload.credit,
        licenseStatus: payload.licenseStatus || 'unknown',
        format: file.type || null,
        fileSizeBytes: file.size,
        durationSeconds: payload.durationSeconds ?? null,
      })
    }
    throw new Error(err.message || 'Upload audio failed')
  }

  return res.json()
}
export const deleteAdminAudio = (id) =>
  apiFetch(`/admin/audio/${id}`, {
    method: 'DELETE',
  })
export const updateAdminAudioMetadata = (id, payload) =>
  apiFetch(`/admin/audio/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
export const replaceAdminAudioFile = async (id, file, payload = {}) => {
  const token = localStorage.getItem('token')
  const formData = new FormData()
  formData.append('file', file)
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value)
    }
  })

  const res = await fetch(`${BASE_URL}/admin/audio/${encodeURIComponent(id)}/replace`, {
    method: 'PATCH',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Gagal mengganti file audio' }))
    throw new Error(error.message || 'Gagal mengganti file audio')
  }
  return res.json()
}

// Bank/Payment Methods
export const fetchAdminPaletteColors = (params) =>
  apiFetch(withParams('/admin/palette-colors', params))
export const updateAdminPaletteColor = (id, payload) =>
  apiFetch(`/admin/palette-colors/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

export const fetchAdminBanks = (params) => apiFetch(withParams('/admin/banks', params))
export const createAdminBank = (payload) =>
  apiFetch('/admin/banks', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
export const updateAdminBank = (id, payload) =>
  apiFetch(`/admin/banks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
export const deleteAdminBank = (id) =>
  apiFetch(`/admin/banks/${id}`, {
    method: 'DELETE',
  })

// Public Master Data
export const getSections = () => apiFetch('/sections')

// Master Sections (Fitur Undangan)
export const fetchAdminSections = (params) => apiFetch(withParams('/admin/sections', params))
export const createAdminSection = (payload) =>
  apiFetch('/admin/sections', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
export const updateAdminSection = (id, payload) =>
  apiFetch(`/admin/sections/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
export const deleteAdminSection = (id) =>
  apiFetch(`/admin/sections/${id}`, {
    method: 'DELETE',
  })
