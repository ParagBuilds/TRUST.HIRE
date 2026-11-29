import { createInitialDemoState, DEMO_PROFILES } from './demoSeed.js'
import { hasPermission } from './demoPermissions.js'
import {
  filterAllowedScopes,
  sanitizeDomain,
  sanitizeText,
} from '../utils/security.js'

const STORAGE_KEY = 'trusthire_demo_state_v1'
const SESSION_KEY = 'trusthire_demo_session_v1'

function formatTimestamp() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours(),
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

function appendAudit(state, actor, action, target) {
  const entry = {
    id: `AUD-${Math.floor(1005 + Math.random() * 8990)}`,
    actor: actor.name,
    actorRole: actor.role,
    action,
    target,
    timestamp: formatTimestamp(),
  }
  return [entry, ...state.auditLogs]
}

export function loadDemoState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seed = createInitialDemoState()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.offers) || !Array.isArray(parsed.auditLogs)) {
      const seed = createInitialDemoState()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    return parsed
  } catch {
    return createInitialDemoState()
  }
}

export function saveDemoState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota errors in restricted environments
  }
}

export function resetDemoState() {
  const fresh = createInitialDemoState()
  saveDemoState(fresh)
  return fresh
}

export function loadDemoSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed.role !== 'string' || !DEMO_PROFILES[parsed.role]) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    return { role: parsed.role, isDemo: true }
  } catch {
    return null
  }
}

export function saveDemoSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY)
    } else {
      // Only store non-sensitive demo role identifier
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ role: session.role, isDemo: true }),
      )
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Create/issue a new offer record.
 * - Company-issued offers start as Pending (or Verified if self-attested by verified employer, let's default to Pending so confirmation flow can also be tested, or allow choosing).
 * - Candidate-submitted offers start as Pending until Company confirms.
 */
export function createDemoOffer(state, actor, payload) {
  if (!hasPermission(actor.role, 'canCreateOffer')) {
    return {
      ok: false,
      error: `${actor.roleLabel} role does not have permission to create offers.`,
    }
  }

  const companyName = sanitizeText(payload.company, 120)
  const roleTitle = sanitizeText(payload.roleTitle, 120)
  if (!companyName || !roleTitle) {
    return { ok: false, error: 'Company name and job title are required.' }
  }

  const newId = `TH-2026-${Math.floor(1050 + Math.random() * 8900)}`
  const initialStatus = actor.role === 'company' && payload.autoVerify ? 'Verified' : 'Pending'
  const safeDomain = sanitizeDomain(payload.domain) || 'novatech-demo.example'
  const newOffer = {
    id: newId,
    companyId: actor.companyId || 'comp-novatech',
    company: companyName.includes('(Demo)') ? companyName : `${companyName} (Demo)`,
    candidateId: 'user-cand-1',
    candidateName: sanitizeText(payload.candidateName, 80) || 'Alex Morgan',
    role: roleTitle,
    domain: safeDomain,
    compensation: sanitizeText(payload.compensation, 40) || '$135,000 / yr',
    date: formatTimestamp().slice(0, 10),
    status: initialStatus,
    trustScore: initialStatus === 'Verified' ? 96 : 74,
    offerDnaHash: `dna-${Math.random().toString(16).slice(2, 14)}`,
    notes:
      initialStatus === 'Verified'
        ? `Issued & signed directly by ${actor.name} in Demo Mode.`
        : `Submitted by ${actor.name} (${actor.roleLabel}); awaiting company confirmation.`,
  }

  const nextState = {
    ...state,
    offers: [newOffer, ...state.offers],
    verificationRequests:
      initialStatus === 'Pending'
        ? [
            {
              id: `VR-${Math.floor(910 + Math.random() * 800)}`,
              offerId: newId,
              company: newOffer.company,
              candidateName: newOffer.candidateName,
              requestedBy: `${actor.name} (${actor.roleLabel})`,
              status: 'Pending',
              createdAt: formatTimestamp().slice(0, 16),
              notes: `Pending employer confirmation for ${newOffer.role}.`,
            },
            ...state.verificationRequests,
          ]
        : state.verificationRequests,
    auditLogs: appendAudit(
      state,
      actor,
      initialStatus === 'Verified' ? 'Issued Verified Offer' : 'Created Offer Record',
      `${newId} (${newOffer.company})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState, offer: newOffer }
}

/**
 * Confirm a pending offer (Company or Admin only).
 * Ensures shared state consistency: Candidate dashboard immediately reflects Verified.
 */
export function confirmDemoOffer(state, actor, offerId) {
  if (!hasPermission(actor.role, 'canConfirmOffer')) {
    return {
      ok: false,
      error: `Permission denied: ${actor.roleLabel} cannot confirm offers. Switch to Company or Admin.`,
    }
  }

  const target = state.offers.find((o) => o.id === offerId)
  if (!target) {
    return { ok: false, error: `Offer ${offerId} not found.` }
  }
  if (target.status === 'Verified') {
    return { ok: false, error: `Offer ${offerId} is already Verified.` }
  }

  const nextOffers = state.offers.map((o) =>
    o.id === offerId
      ? {
          ...o,
          status: 'Verified',
          trustScore: 97,
          notes: `Confirmed by ${actor.name} (${actor.roleLabel}) at ${formatTimestamp()}.`,
        }
      : o,
  )

  const nextRequests = state.verificationRequests.map((req) =>
    req.offerId === offerId ? { ...req, status: 'Approved' } : req,
  )

  const nextState = {
    ...state,
    offers: nextOffers,
    verificationRequests: nextRequests,
    auditLogs: appendAudit(state, actor, 'Confirmed Offer', `${offerId} (${target.company})`),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState }
}

/**
 * Request verification for an existing offer (Candidate, HR, Admin).
 * Allows selecting the registered issuing company.
 */
export function requestDemoVerification(state, actor, offerId, notes = '', selectedCompanyId = null) {
  if (!hasPermission(actor.role, 'canRequestVerification')) {
    return {
      ok: false,
      error: `${actor.roleLabel} cannot initiate verification requests.`,
    }
  }

  const target = state.offers.find((o) => o.id === offerId)
  if (!target) {
    return { ok: false, error: `Offer ${offerId} not found.` }
  }

  const selectedCompany = selectedCompanyId
    ? state.companies.find((c) => c.id === selectedCompanyId)
    : state.companies.find((c) => c.id === target.companyId)

  const targetCompanyId = selectedCompany?.id || target.companyId
  const targetCompanyName = selectedCompany?.name || target.company
  const nowStr = formatTimestamp().slice(0, 16)

  const newReq = {
    id: `VR-${Math.floor(910 + Math.random() * 800)}`,
    offerId,
    companyId: targetCompanyId,
    company: targetCompanyName,
    candidateName: target.candidateName,
    roleTitle: target.role,
    requestedBy: `${actor.name} (${actor.roleLabel})`,
    status: 'Pending',
    createdAt: nowStr,
    updatedAt: nowStr,
    respondedBy: null,
    explanation: '',
    notes: notes.trim() || `Verification requested for ${target.role}.`,
  }

  const nextState = {
    ...state,
    verificationRequests: [newReq, ...state.verificationRequests],
    auditLogs: appendAudit(
      state,
      actor,
      'Requested Company Verification',
      `${offerId} -> ${targetCompanyName}`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState, request: newReq }
}

/**
 * Respond to a verification request (Company or Admin).
 * Enforces ownership: unrelated companies cannot confirm/reject offers they did not issue.
 * Statuses: 'Confirmed by Issuer' | 'Rejected by Issuer' | 'Clarification Requested'
 */
export function respondToVerificationRequest(
  state,
  actor,
  requestId,
  decisionStatus,
  explanation = '',
) {
  if (!hasPermission(actor.role, 'canConfirmOffer')) {
    return {
      ok: false,
      error: `Permission denied: ${actor.roleLabel} cannot respond to company verification requests.`,
    }
  }

  const req = state.verificationRequests.find((r) => r.id === requestId)
  if (!req) {
    return { ok: false, error: `Verification request ${requestId} not found.` }
  }

  // Ownership check for Company role
  if (actor.role === 'company' && req.companyId && actor.companyId !== req.companyId) {
    return {
      ok: false,
      error: `Ownership guard: ${actor.name} cannot respond to ${req.offerId} because it belongs to ${req.company}.`,
    }
  }

  if (
    (decisionStatus === 'Rejected by Issuer' ||
      decisionStatus === 'Clarification Requested') &&
    !explanation.trim()
  ) {
    return {
      ok: false,
      error: 'Please provide an explanation when rejecting or requesting clarification.',
    }
  }

  const nowStr = formatTimestamp().slice(0, 16)
  const nextRequests = state.verificationRequests.map((r) =>
    r.id === requestId
      ? {
          ...r,
          status: decisionStatus,
          updatedAt: nowStr,
          respondedBy: actor.name,
          explanation:
            explanation.trim() || `Confirmed by ${actor.name} in Demo Mode.`,
        }
      : r,
  )

  const offerStatusMap = {
    'Confirmed by Issuer': 'Verified',
    'Rejected by Issuer': 'Flagged',
    'Clarification Requested': 'Pending',
  }

  const nextOffers = state.offers.map((o) =>
    o.id === req.offerId
      ? {
          ...o,
          status: offerStatusMap[decisionStatus] || o.status,
          trustScore:
            decisionStatus === 'Confirmed by Issuer'
              ? 98
              : decisionStatus === 'Rejected by Issuer'
                ? 15
                : 65,
          notes: `${decisionStatus} by ${actor.name}: ${
            explanation.trim() || 'Verified against company records.'
          }`,
        }
      : o,
  )

  const nextState = {
    ...state,
    verificationRequests: nextRequests,
    offers: nextOffers,
    auditLogs: appendAudit(
      state,
      actor,
      decisionStatus,
      `${req.offerId} (${req.company})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState }
}

/**
 * Toggle consent status (Candidate only).
 */
export function toggleDemoConsent(state, actor, consentId) {
  if (!hasPermission(actor.role, 'canManageConsent')) {
    return {
      ok: false,
      error: `Only Candidates can grant or revoke Consent Center permissions.`,
    }
  }

  const target = state.consentRecords.find((c) => c.id === consentId)
  if (!target) {
    return { ok: false, error: 'Consent record not found.' }
  }

  const nextStatus = target.status === 'Active' ? 'Revoked' : 'Active'
  const nextConsents = state.consentRecords.map((c) =>
    c.id === consentId ? { ...c, status: nextStatus } : c,
  )

  const nextState = {
    ...state,
    consentRecords: nextConsents,
    auditLogs: appendAudit(
      state,
      actor,
      nextStatus === 'Active' ? 'Granted Consent' : 'Revoked Consent',
      target.recipientName,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState, nextStatus }
}

/**
 * Grant a new granular consent permission (Candidate only).
 */
export function grantDemoConsent(state, actor, payload) {
  if (!hasPermission(actor.role, 'canManageConsent')) {
    return {
      ok: false,
      error: 'Only Candidates can grant Consent Control permissions.',
    }
  }

  const safeRecipient = sanitizeText(payload.recipientName, 120)
  const safeScopes = filterAllowedScopes(payload.allowedScopes)
  if (!safeRecipient || !payload.offerId) {
    return { ok: false, error: 'Recipient and Offer ID are required.' }
  }
  if (safeScopes.length === 0) {
    return { ok: false, error: 'Select at least one valid information category to share.' }
  }

  const nowStr = formatTimestamp().slice(0, 16)
  const newConsent = {
    id: `CON-${Math.floor(310 + Math.random() * 680)}`,
    candidateId: actor.id,
    recipientName: safeRecipient,
    recipientRole: 'hr',
    offerId: sanitizeText(payload.offerId, 40),
    allowedScopes: safeScopes,
    status: 'Active',
    grantedAt: nowStr,
    expiresAt: sanitizeText(payload.expiresAt, 20) || '2026-12-15',
  }

  const nextState = {
    ...state,
    consentRecords: [newConsent, ...state.consentRecords],
    auditLogs: appendAudit(
      state,
      actor,
      'Granted Granular Consent',
      `${payload.offerId} -> ${payload.recipientName} (${payload.allowedScopes.join(', ')})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState, consent: newConsent }
}

/**
 * Log an HR access attempt (Permitted or Denied) in accessHistory & auditLogs.
 */
export function logConsentAccessAttempt(state, actor, offerId, fieldRequested, outcome) {
  const existingHistory = Array.isArray(state.accessHistory)
    ? state.accessHistory
    : []

  const entry = {
    id: `ACC-${Math.floor(110 + Math.random() * 880)}`,
    actor: `${actor.name} (${actor.roleLabel})`,
    offerId,
    fieldRequested,
    outcome,
    timestamp: formatTimestamp().slice(0, 16),
  }

  const nextState = {
    ...state,
    accessHistory: [entry, ...existingHistory],
    auditLogs: appendAudit(
      state,
      actor,
      `Access ${outcome}`,
      `${offerId} (${fieldRequested})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState, entry }
}

/**
 * Submit a fraud report against an offer or domain.
 */
export function submitDemoFraudReport(state, actor, payload) {
  if (!hasPermission(actor.role, 'canSubmitFraudReport')) {
    return { ok: false, error: 'You do not have permission to submit fraud reports.' }
  }

  const targetEntity = sanitizeText(payload.targetEntity, 120)
  const reason = sanitizeText(payload.reason, 500)
  if (!targetEntity || !reason) {
    return { ok: false, error: 'Target entity and reason are required.' }
  }

  const newReportId = `FR-${Math.floor(510 + Math.random() * 480)}`
  const nowStr = formatTimestamp().slice(0, 16)
  const newReport = {
    id: newReportId,
    offerId: sanitizeText(payload.offerId, 40) || 'N/A',
    targetEntity,
    domain: sanitizeDomain(payload.domain) || 'suspicious-domain.example',
    category: sanitizeText(payload.category, 80) || 'Other',
    reportedBy: actor.name,
    severity: payload.severity || 'High',
    reason,
    evidenceRef: sanitizeText(payload.evidenceRef, 200) || 'None provided',
    status: 'Report Received',
    workflowStage: 'Submitted',
    investigationNotes: [],
    partyResponse: '',
    findingSummary: '',
    createdAt: nowStr,
    updatedAt: nowStr,
  }

  const existingEvidence = Array.isArray(state.evidenceLocker)
    ? state.evidenceLocker
    : []

  const nextEvidence = payload.evidenceFile
    ? [
        {
          id: `EV-${Math.floor(810 + Math.random() * 180)}`,
          fileName: payload.evidenceFile.fileName,
          fileType: payload.evidenceFile.fileType || 'application/octet-stream',
          fileSize: payload.evidenceFile.fileSize || 'N/A',
          uploadTimestamp: nowStr,
          relatedReportId: newReportId,
          uploadedBy: actor.name,
          reviewStatus: 'Pending Review',
        },
        ...existingEvidence,
      ]
    : existingEvidence

  // Fair Risk Registry: never automatically mark an offer or entity fraudulent from an unverified allegation.
  const nextState = {
    ...state,
    fraudReports: [newReport, ...state.fraudReports],
    evidenceLocker: nextEvidence,
    auditLogs: appendAudit(
      state,
      actor,
      'Submitted Fraud Report',
      `${newReport.id} (${targetEntity})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState, report: newReport }
}

/**
 * Admin / Fair Risk Registry actions:
 * Update status, add investigation notes, review evidence, record findings, or handle appeals.
 */
export function updateFraudReportWorkflow(
  state,
  actor,
  reportId,
  { nextStatus, workflowStage, noteText, findingSummary, evidenceId, evidenceReviewStatus },
) {
  if (!hasPermission(actor.role, 'canReviewFraudReport')) {
    return {
      ok: false,
      error: 'Permission denied: Only TrustHire Admin can update investigation status or record findings.',
    }
  }

  const target = state.fraudReports.find((r) => r.id === reportId)
  if (!target) {
    return { ok: false, error: `Fraud report ${reportId} not found.` }
  }

  const nowStr = formatTimestamp().slice(0, 16)
  const nextNotes = noteText?.trim()
    ? [
        ...(Array.isArray(target.investigationNotes) ? target.investigationNotes : []),
        {
          id: `NOTE-${Math.floor(100 + Math.random() * 890)}`,
          author: actor.name,
          text: noteText.trim(),
          timestamp: nowStr,
        },
      ]
    : target.investigationNotes || []

  const nextReports = state.fraudReports.map((r) =>
    r.id === reportId
      ? {
          ...r,
          status: nextStatus || r.status,
          workflowStage: workflowStage || r.workflowStage,
          investigationNotes: nextNotes,
          findingSummary: findingSummary?.trim() || r.findingSummary,
          updatedAt: nowStr,
        }
      : r,
  )

  const nextEvidence =
    evidenceId && Array.isArray(state.evidenceLocker)
      ? state.evidenceLocker.map((ev) =>
          ev.id === evidenceId
            ? { ...ev, reviewStatus: evidenceReviewStatus || 'Reviewed' }
            : ev,
        )
      : state.evidenceLocker

  const actionDesc = nextStatus
    ? `Updated Report Status -> ${nextStatus}`
    : noteText?.trim()
      ? 'Added Investigation Note'
      : 'Reviewed Evidence'

  const nextState = {
    ...state,
    fraudReports: nextReports,
    evidenceLocker: nextEvidence,
    auditLogs: appendAudit(state, actor, actionDesc, `${reportId} (${target.targetEntity})`),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState }
}

/**
 * Allow reported party / Company to submit a response or appeal.
 */
export function submitPartyAppealOrResponse(state, actor, reportId, responseText, isAppeal = false) {
  if (!responseText?.trim()) {
    return { ok: false, error: 'Please enter a response or appeal explanation.' }
  }
  const target = state.fraudReports.find((r) => r.id === reportId)
  if (!target) {
    return { ok: false, error: `Report ${reportId} not found.` }
  }

  const nowStr = formatTimestamp().slice(0, 16)
  const nextReports = state.fraudReports.map((r) =>
    r.id === reportId
      ? {
          ...r,
          partyResponse: `${actor.name}: ${responseText.trim()}`,
          status: isAppeal ? 'Appeal Pending' : r.status,
          workflowStage: isAppeal ? 'Appeal' : 'Response Opportunity',
          updatedAt: nowStr,
        }
      : r,
  )

  const nextState = {
    ...state,
    fraudReports: nextReports,
    auditLogs: appendAudit(
      state,
      actor,
      isAppeal ? 'Submitted Appeal' : 'Submitted Party Response',
      `${reportId} (${target.targetEntity})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState }
}

/**
 * Review & resolve a fraud report (Admin only).
 */
export function resolveDemoFraudReport(state, actor, reportId, resolution) {
  if (!hasPermission(actor.role, 'canReviewFraudReport')) {
    return {
      ok: false,
      error: `Permission denied: Only TrustHire Admin can resolve fraud reports.`,
    }
  }

  const target = state.fraudReports.find((r) => r.id === reportId)
  if (!target) {
    return { ok: false, error: `Fraud report ${reportId} not found.` }
  }

  const nextReports = state.fraudReports.map((r) =>
    r.id === reportId ? { ...r, status: resolution } : r,
  )

  const nextState = {
    ...state,
    fraudReports: nextReports,
    auditLogs: appendAudit(
      state,
      actor,
      `Marked Fraud Report ${resolution}`,
      `${reportId} (${target.targetEntity})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState }
}

/**
 * Save an Offer DNA fingerprint & extraction record into persistent demo state.
 */
export function saveOfferDnaRecord(state, actor, recordPayload) {
  const existingList = Array.isArray(state.offerDnaRecords)
    ? state.offerDnaRecords
    : []

  const newRecord = {
    id: `DNA-REC-${Math.floor(210 + Math.random() * 780)}`,
    fileName: recordPayload.fileName,
    fileSizeFormatted: recordPayload.fileSizeFormatted,
    uploadedAt: recordPayload.uploadedAt || new Date().toISOString(),
    sha256: recordPayload.sha256,
    verificationStatus: recordPayload.verificationStatus || 'Pending',
    normalizedText: recordPayload.normalizedText || '',
    extractedFields: recordPayload.extractedFields || {},
  }

  const nextState = {
    ...state,
    offerDnaRecords: [newRecord, ...existingList],
    auditLogs: appendAudit(
      state,
      actor,
      'Saved Offer DNA Fingerprint',
      `${newRecord.id} (${newRecord.fileName})`,
    ),
  }

  saveDemoState(nextState)
  return { ok: true, state: nextState, record: newRecord }
}
