import { BASE_URL } from "./client"

const IMAGE_UPLOAD_TARGET_BYTES = 800 * 1024 // Reduced from 900KB to be safer against 1MB limits
const IMAGE_UPLOAD_MAX_DIMENSION = 1600
const IMAGE_UPLOAD_QUALITY = 0.8
const UPLOAD_MAX_FILE_SIZE_MB = Number(import.meta.env.VITE_UPLOAD_MAX_FILE_SIZE_MB) || 25
const UPLOAD_MAX_FILE_SIZE_BYTES = UPLOAD_MAX_FILE_SIZE_MB * 1024 * 1024

const formatFileSize = (bytes) => {
  if (!Number.isFinite(bytes)) return '0 MB'
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

const isCompressibleImage = (file) => (
  file.type.startsWith('image/') &&
  !['image/svg+xml', 'image/gif'].includes(file.type)
)

const loadImage = (file) => new Promise((resolve, reject) => {
  const image = new Image()
  const objectUrl = URL.createObjectURL(file)

  image.onload = () => {
    URL.revokeObjectURL(objectUrl)
    resolve(image)
  }
  image.onerror = () => {
    URL.revokeObjectURL(objectUrl)
    reject(new Error('Unable to read image file'))
  }
  image.src = objectUrl
})

const canvasToBlob = (canvas, type, quality) => new Promise((resolve) => {
  canvas.toBlob(resolve, type, quality)
})

const getCompressedFileName = (fileName, extension = 'webp') => {
  const dotIndex = fileName.lastIndexOf('.')
  const baseName = dotIndex > -1 ? fileName.slice(0, dotIndex) : fileName
  return `${baseName}.${extension}`
}

// Formats every browser can display. HEIC is not one of them (Safari only).
const WEB_SAFE_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/**
 * @param {File} file
 * @param {{ webSafe?: boolean }} options webSafe: use JPEG when the browser cannot encode WebP,
 *   and never return a file that other browsers cannot display. JPEG drops transparency, so
 *   use this for photos only.
 */
export const compressImageForUpload = async (file, { webSafe = false } = {}) => {
  if (!isCompressibleImage(file)) {
    return file
  }

  if (file.type === 'image/webp' && file.size <= IMAGE_UPLOAD_TARGET_BYTES) {
    return file
  }

  const image = await loadImage(file)
  const scale = Math.min(
    1,
    IMAGE_UPLOAD_MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight)
  )
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  canvas.width = width
  canvas.height = height
  const canKeepOriginal = !webSafe || WEB_SAFE_IMAGE_TYPES.includes(file.type)
  if (!context) {
    if (!canKeepOriginal) throw new Error('Unable to convert image file')
    return file
  }
  context.drawImage(image, 0, 0, width, height)

  let outputType = 'image/webp'
  let quality = IMAGE_UPLOAD_QUALITY
  let blob = await canvasToBlob(canvas, outputType, quality)

  // Browsers without a WebP encoder silently return a (large) PNG instead
  if (webSafe && blob?.type !== 'image/webp') {
    context.globalCompositeOperation = 'destination-over'
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    outputType = 'image/jpeg'
    blob = await canvasToBlob(canvas, outputType, quality)
  }

  while (blob && blob.size > IMAGE_UPLOAD_TARGET_BYTES && quality > 0.52) {
    quality -= 0.08
    blob = await canvasToBlob(canvas, outputType, quality)
  }

  if (canKeepOriginal && (!blob || blob.size >= file.size)) {
    return file
  }
  if (!blob) {
    throw new Error('Unable to convert image file')
  }

  const extension = outputType === 'image/jpeg' ? 'jpg' : 'webp'
  return new File([blob], getCompressedFileName(file.name, extension), {
    type: outputType,
    lastModified: Date.now(),
  })
}

export const uploadFileApi = async (file) => {
  try {
    if (!file || !(file instanceof File)) {
      throw new Error('Invalid file object')
    }

    const uploadFile = await compressImageForUpload(file).catch((error) => {
      console.warn('Image compression skipped:', error.message)
      return file
    })

    if (uploadFile.size > UPLOAD_MAX_FILE_SIZE_BYTES) {
      throw new Error(
        `Ukuran file ${formatFileSize(uploadFile.size)} melebihi batas upload ${UPLOAD_MAX_FILE_SIZE_MB} MB. Silakan gunakan file yang lebih kecil.`
      )
    }

    const formData = new FormData()
    formData.append('file', uploadFile, uploadFile.name)

    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/upload`,{
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData
    })

    if (!response.ok) {
      const errorText = await response.text()
      if (response.status === 413) {
        throw new Error('Ukuran file terlalu besar. Silakan gunakan file yang lebih kecil atau resolusi lebih rendah.')
      }
      throw new Error(`Upload failed: ${response.status} - ${errorText}`)
    }

    return await response.json().catch(() => ({})) // Handle empty response
  } catch (error) {
    let finalError = error
    if (error.message === 'Failed to fetch') {
      finalError = new Error('Gagal mengunggah file. Server kemungkinan menolak ukuran request sebelum aplikasi memprosesnya, atau koneksi internet bermasalah.')
    }
    
    console.error('Upload error:', {
      fileName: file?.name,
      fileSize: file?.size,
      error: error.message,
    })
    throw finalError
  }
}

export const deleteFileApi = async (fileUrl) => {
  try {
    if (!fileUrl) return

    const response = await fetch(`${BASE_URL}/upload`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fileUrl })
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Delete failed: ${response.status} - ${errorText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Delete error:', {
      fileUrl,
      error: error.message,
    })
    // We don't necessarily want to throw here as this is often a cleanup operation
    return null
  }
}
