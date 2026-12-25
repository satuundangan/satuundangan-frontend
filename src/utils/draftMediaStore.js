/**
 * Lightweight IndexedDB persistence for Studio draft media (SAT-118)
 * Preserves cropped data URLs and File/Blob objects across full-page OAuth redirects
 * (e.g. Google Login -> /auth/callback -> /create) without bloating localStorage.
 * Safely degrades to a no-op when IndexedDB is unavailable (private mode / JSDOM).
 */

const DB_NAME = 'su_studio_draft_media'
const STORE_NAME = 'media'
const DB_VERSION = 1
const TTL_MS = 24 * 60 * 60 * 1000

export const DRAFT_MEDIA_KEYS = [
  'bridePhoto',
  'bridePhotoFile',
  'groomPhoto',
  'groomPhotoFile',
  'photoCouple',
  'photoCoupleFile',
  'qrisImage',
  'qrisImageFile',
]

function openMediaDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return resolve(null)
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    } catch (err) {
      reject(err)
    }
  })
}

export function extractDraftMedia(formData = {}) {
  const media = {}
  for (const key of DRAFT_MEDIA_KEYS) {
    const val = formData[key]
    if (val) {
      media[key] = val
    }
  }
  return media
}

export async function saveDraftMedia(draftKey, formData = {}) {
  try {
    const media = extractDraftMedia(formData)
    if (!Object.keys(media).length) return false
    const db = await openMediaDb()
    if (!db) return false

    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put({ media, timestamp: Date.now() }, draftKey)
      tx.oncomplete = () => {
        db.close()
        resolve(true)
      }
      tx.onerror = () => {
        db.close()
        resolve(false)
      }
    })
  } catch {
    return false
  }
}

export async function loadDraftMedia(draftKey) {
  try {
    const db = await openMediaDb()
    if (!db) return null

    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(draftKey)
      req.onsuccess = () => {
        const record = req.result
        db.close()
        if (!record || !record.media || !record.timestamp) return resolve(null)
        if (Date.now() - record.timestamp > TTL_MS) {
          clearDraftMedia(draftKey)
          return resolve(null)
        }
        resolve(record.media)
      }
      req.onerror = () => {
        db.close()
        resolve(null)
      }
    })
  } catch {
    return null
  }
}

export async function clearDraftMedia(draftKey) {
  try {
    const db = await openMediaDb()
    if (!db) return false

    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(draftKey)
      tx.oncomplete = () => {
        db.close()
        resolve(true)
      }
      tx.onerror = () => {
        db.close()
        resolve(false)
      }
    })
  } catch {
    return false
  }
}
