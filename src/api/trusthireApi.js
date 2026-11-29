/**
 * REST API client for the TrustHire Node.js Express backend.
 * Uses Vite's /api proxy in development (or VITE_API_BASE_URL in production).
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

async function apiRequest(path, { method = 'GET', role, body } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  }
  if (role) {
    headers['X-Demo-Role'] = role
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data.ok) {
    return {
      ok: false,
      networkError: false,
      error: data.error || `Request failed (${response.status})`,
    }
  }
  return { ok: true, ...data }
}

export const trusthireApi = {
  fetchState: () => apiRequest('/api/state'),
  resetState: (role) => apiRequest('/api/reset', { method: 'POST', role }),
  createOffer: (role, payload) =>
    apiRequest('/api/offers', { method: 'POST', role, body: payload }),
  confirmOffer: (role, offerId) =>
    apiRequest(`/api/offers/${encodeURIComponent(offerId)}/confirm`, {
      method: 'POST',
      role,
    }),
  requestVerification: (role, payload) =>
    apiRequest('/api/verifications', { method: 'POST', role, body: payload }),
  respondVerification: (role, requestId, payload) =>
    apiRequest(`/api/verifications/${encodeURIComponent(requestId)}/respond`, {
      method: 'POST',
      role,
      body: payload,
    }),
  grantConsent: (role, payload) =>
    apiRequest('/api/consents', { method: 'POST', role, body: payload }),
  toggleConsent: (role, consentId) =>
    apiRequest(`/api/consents/${encodeURIComponent(consentId)}/toggle`, {
      method: 'POST',
      role,
    }),
  logAccessAttempt: (role, payload) =>
    apiRequest('/api/access-history', { method: 'POST', role, body: payload }),
  submitFraudReport: (role, payload) =>
    apiRequest('/api/fraud-reports', { method: 'POST', role, body: payload }),
  updateFraudWorkflow: (role, reportId, payload) =>
    apiRequest(`/api/fraud-reports/${encodeURIComponent(reportId)}/workflow`, {
      method: 'POST',
      role,
      body: payload,
    }),
  submitPartyResponse: (role, reportId, payload) =>
    apiRequest(`/api/fraud-reports/${encodeURIComponent(reportId)}/response`, {
      method: 'POST',
      role,
      body: payload,
    }),
  saveOfferDnaRecord: (role, payload) =>
    apiRequest('/api/offer-dna', { method: 'POST', role, body: payload }),
}
