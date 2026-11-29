/**
 * Real SHA-256 fingerprint generation using the browser Web Crypto API.
 * Note: A cryptographic hash is a duplicate identifier, not proof of authenticity.
 */

export async function generateSha256Hex(arrayBuffer) {
  if (!globalThis.crypto?.subtle) {
    throw new Error(
      'Web Crypto API (crypto.subtle) is unavailable in this browser context.',
    )
  }

  const digestBuffer = await globalThis.crypto.subtle.digest(
    'SHA-256',
    arrayBuffer,
  )
  const hashArray = Array.from(new Uint8Array(digestBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function findExactHashMatch(sha256Hex, existingRecords = []) {
  if (!sha256Hex) return null
  return (
    existingRecords.find(
      (rec) => rec.sha256 && rec.sha256.toLowerCase() === sha256Hex.toLowerCase(),
    ) || null
  )
}
