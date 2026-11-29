/**
 * Role-based permission matrix for TrustHire Interactive Demo Engine.
 * Enforces distinct capabilities across Candidate, HR, Company, and Admin.
 */

export const ROLE_PERMISSIONS = {
  candidate: {
    canCreateOffer: true, // Submit an offer for verification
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
    canCreateOffer: true, // Issue official offers
    canConfirmOffer: true, // Confirm pending offers for their company
    canRequestVerification: false,
    canManageConsent: false,
    canSubmitFraudReport: true,
    canReviewFraudReport: false,
    canViewAuditLogs: true, // Own company audit history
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
