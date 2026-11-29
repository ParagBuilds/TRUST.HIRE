/**
 * Client-side security helpers for input sanitization, URL safety,
 * and strict consent expiration enforcement.
 */

const ALLOWED_CONSENT_SCOPES = new Set([
  'offerAuthenticity',
  'companyConfirmation',
  'jobRole',
  'compensationDetails',
  'joiningDate',
])

export function sanitizeText(value, maxLength = 300) {
  if (value == null) return ''
  return String(value)
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength)
}

export function sanitizeDomain(value) {
  const cleaned = sanitizeText(value, 120)
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
  if (!cleaned || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleaned)) {
    return ''
  }
  return cleaned
}

export function isSafeBlobUrl(url) {
  return typeof url === 'string' && url.startsWith('blob:')
}

export function filterAllowedScopes(scopes) {
  if (!Array.isArray(scopes)) return []
  return scopes.filter((s) => ALLOWED_CONSENT_SCOPES.has(s))
}

export function isConsentCurrentlyActive(consent) {
  if (!consent || consent.status !== 'Active') return false
  if (!consent.expiresAt) return true
  const expiry = new Date(`${consent.expiresAt}T23:59:59`)
  if (Number.isNaN(expiry.getTime())) return false
  return expiry.getTime() >= Date.now()
}
