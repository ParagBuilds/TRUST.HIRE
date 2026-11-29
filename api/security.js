const ALLOWED_CONSENT_SCOPES = new Set([
  'offerAuthenticity',
  'companyConfirmation',
  'jobRole',
  'compensationDetails',
  'joiningDate',
])

const ROLE_PERMISSIONS = {
  candidate: {
    canCreateOffer: true,
    canConfirmOffer: false,
    canRequestVerification: true,
    canManageConsent: true,
    canSubmitFraudReport: true,
    canReviewFraudReport: false,
    canViewAuditLogs: false,
  },
  hr: {
    canCreateOffer: false,
    canConfirmOffer: false,
    canRequestVerification: true,
    canManageConsent: false,
    canSubmitFraudReport: true,
    canReviewFraudReport: false,
    canViewAuditLogs: false,
  },
  company: {
    canCreateOffer: true,
    canConfirmOffer: true,
    canRequestVerification: false,
    canManageConsent: false,
    canSubmitFraudReport: true,
    canReviewFraudReport: false,
    canViewAuditLogs: true,
  },
  admin: {
    canCreateOffer: false,
    canConfirmOffer: true,
    canRequestVerification: true,
    canManageConsent: false,
    canSubmitFraudReport: true,
    canReviewFraudReport: true,
    canViewAuditLogs: true,
  },
}

export function hasPermission(role, permissionKey) {
  return Boolean(ROLE_PERMISSIONS[role]?.[permissionKey])
}

export function sanitizeText(value, maxLength = 300) {
  if (value == null) return ''
  return String(value)
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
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

export function filterAllowedScopes(scopes) {
  if (!Array.isArray(scopes)) return []
  return scopes.filter((s) => ALLOWED_CONSENT_SCOPES.has(s))
}
