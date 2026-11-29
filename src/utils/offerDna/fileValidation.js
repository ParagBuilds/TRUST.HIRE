/**
 * Safe PDF file validation and metadata helpers for Offer DNA.
 */

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export async function validatePdfFile(file) {
  if (!file) {
    return { ok: false, error: 'No file selected.' }
  }

  const nameLower = (file.name || '').toLowerCase()
  const isPdfExtension = nameLower.endsWith('.pdf')
  const isPdfMime = file.type === 'application/pdf' || file.type === ''

  if (!isPdfExtension || !isPdfMime) {
    return {
      ok: false,
      error: `Invalid file type "${file.name}". Only PDF (.pdf) documents are supported.`,
    }
  }

  if (file.size <= 0) {
    return { ok: false, error: 'The selected PDF file is empty (0 bytes).' }
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    return {
      ok: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the 10 MB limit.`,
    }
  }

  try {
    const buffer = await file.arrayBuffer()
    const headerBytes = new Uint8Array(buffer.slice(0, 5))
    const headerStr = String.fromCharCode(...headerBytes)
    if (headerStr !== '%PDF-') {
      return {
        ok: false,
        error:
          'File header check failed: this file does not appear to be a valid PDF (%PDF- signature missing).',
      }
    }

    return {
      ok: true,
      buffer,
      metadata: {
        fileName: file.name,
        fileSize: file.size,
        fileSizeFormatted: formatFileSize(file.size),
        uploadedAt: new Date().toISOString(),
      },
    }
  } catch {
    return {
      ok: false,
      error: 'Unable to read the selected file bytes. Please try again.',
    }
  }
}
