import express from 'express'
import cors from 'cors'
import { DEMO_PROFILES } from './seedData.js'
import {
  filterAllowedScopes,
  hasPermission,
  sanitizeDomain,
  sanitizeText,
} from './security.js'
import { loadDb, resetDb, saveDb } from './storage.js'

const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none')
  res.setHeader('Cache-Control', 'no-store')
  next()
})

function nowStr() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19)
}

function getActor(req) {
  const role = String(req.headers['x-demo-role'] || '')
    .trim()
    .toLowerCase()
  return DEMO_PROFILES[role] || null
}

function appendAudit(state, actor, action, target) {
  const entry = {
    id: `AUD-${Math.floor(1005 + Math.random() * 8990)}`,
    actor: actor.name,
    actorRole: actor.role,
    action,
    target,
    timestamp: nowStr(),
  }
  state.auditLogs = [entry, ...(state.auditLogs || [])]
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'trusthire-node-api' })
})

app.get('/api/state', (_req, res) => {
  res.json({ ok: true, state: loadDb() })
})

app.post('/api/reset', (req, res) => {
  const actor = getActor(req)
  if (!actor) {
    return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  }
  return res.json({ ok: true, state: resetDb() })
})

app.post('/api/offers', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canCreateOffer')) {
    return res.status(403).json({ ok: false, error: `${actor.roleLabel} cannot create offers.` })
  }

  const payload = req.body || {}
  const companyName = sanitizeText(payload.company, 120)
  const roleTitle = sanitizeText(payload.roleTitle, 120)
  if (!companyName || !roleTitle) {
    return res.status(400).json({ ok: false, error: 'Company name and job title are required.' })
  }

  const state = loadDb()
  const newId = `TH-2026-${Math.floor(1050 + Math.random() * 8900)}`
  const initialStatus = actor.role === 'company' && payload.autoVerify ? 'Verified' : 'Pending'
  const safeDomain = sanitizeDomain(payload.domain) || 'novatech-demo.example'
  const displayCompany = companyName.includes('(Demo)') ? companyName : `${companyName} (Demo)`

  const newOffer = {
    id: newId,
    companyId: actor.companyId || 'comp-novatech',
    company: displayCompany,
    candidateId: 'user-cand-1',
    candidateName: sanitizeText(payload.candidateName, 80) || 'Alex Morgan',
    role: roleTitle,
    domain: safeDomain,
    compensation: sanitizeText(payload.compensation, 40) || '$135,000 / yr',
    date: nowStr().slice(0, 10),
    status: initialStatus,
    trustScore: initialStatus === 'Verified' ? 96 : 74,
    offerDnaHash: `dna-${Math.random().toString(16).slice(2, 14)}`,
    notes:
      initialStatus === 'Verified'
        ? `Issued & signed directly by ${actor.name} in Node API.`
        : `Submitted by ${actor.name} (${actor.roleLabel}); awaiting company confirmation.`,
  }

  state.offers = [newOffer, ...(state.offers || [])]
  if (initialStatus === 'Pending') {
    state.verificationRequests = [
      {
        id: `VR-${Math.floor(910 + Math.random() * 80)}`,
        offerId: newId,
        companyId: newOffer.companyId,
        company: displayCompany,
        candidateName: newOffer.candidateName,
        roleTitle,
        requestedBy: `${actor.name} (${actor.roleLabel})`,
        status: 'Pending',
        createdAt: nowStr().slice(0, 16),
        updatedAt: nowStr().slice(0, 16),
        respondedBy: null,
        explanation: '',
        notes: `Pending employer confirmation for ${roleTitle}.`,
      },
      ...(state.verificationRequests || []),
    ]
  }

  appendAudit(state, actor, 'Created Offer Record', `${newId} (${displayCompany})`)
  saveDb(state)
  return res.status(201).json({ ok: true, state, offer: newOffer })
})

app.post('/api/offers/:offerId/confirm', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canConfirmOffer')) {
    return res.status(403).json({ ok: false, error: `${actor.roleLabel} cannot confirm offers.` })
  }

  const { offerId } = req.params
  const state = loadDb()
  const target = state.offers.find((o) => o.id === offerId)
  if (!target) return res.status(404).json({ ok: false, error: `Offer ${offerId} not found.` })
  if (actor.role === 'company' && target.companyId !== actor.companyId) {
    return res.status(403).json({ ok: false, error: `Ownership guard: ${actor.name} cannot confirm ${offerId}.` })
  }

  target.status = 'Verified'
  target.trustScore = 97
  target.notes = `Confirmed by ${actor.name} (${actor.roleLabel}) at ${nowStr()}.`

  for (const r of state.verificationRequests) {
    if (r.offerId === offerId) {
      r.status = 'Confirmed by Issuer'
      r.updatedAt = nowStr().slice(0, 16)
      r.respondedBy = actor.name
    }
  }

  appendAudit(state, actor, 'Confirmed Offer', `${offerId} (${target.company})`)
  saveDb(state)
  return res.json({ ok: true, state })
})

app.post('/api/verifications', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canRequestVerification')) {
    return res.status(403).json({ ok: false, error: `${actor.roleLabel} cannot request verification.` })
  }

  const payload = req.body || {}
  const offerId = sanitizeText(payload.offerId, 40)
  const notes = sanitizeText(payload.notes, 300)
  const selectedCompanyId = sanitizeText(payload.selectedCompanyId, 40)

  const state = loadDb()
  const target = state.offers.find((o) => o.id === offerId)
  if (!target) return res.status(404).json({ ok: false, error: `Offer ${offerId} not found.` })

  const company = state.companies.find(
    (c) => c.id === (selectedCompanyId || target.companyId),
  )
  const compId = company?.id || target.companyId
  const compName = company?.name || target.company

  const newReq = {
    id: `VR-${Math.floor(910 + Math.random() * 80)}`,
    offerId,
    companyId: compId,
    company: compName,
    candidateName: target.candidateName,
    roleTitle: target.role,
    requestedBy: `${actor.name} (${actor.roleLabel})`,
    status: 'Pending',
    createdAt: nowStr().slice(0, 16),
    updatedAt: nowStr().slice(0, 16),
    respondedBy: null,
    explanation: '',
    notes: notes || `Verification requested for ${target.role}.`,
  }

  state.verificationRequests = [newReq, ...state.verificationRequests]
  appendAudit(state, actor, 'Requested Company Verification', `${offerId} -> ${compName}`)
  saveDb(state)
  return res.status(201).json({ ok: true, state, request: newReq })
})

app.post('/api/verifications/:requestId/respond', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canConfirmOffer')) {
    return res.status(403).json({ ok: false, error: 'Only Company or Admin can respond.' })
  }

  const { requestId } = req.params
  const payload = req.body || {}
  const decision = sanitizeText(payload.decisionStatus, 60)
  const explanation = sanitizeText(payload.explanation, 400)

  const state = loadDb()
  const vReq = state.verificationRequests.find((r) => r.id === requestId)
  if (!vReq) return res.status(404).json({ ok: false, error: `Request ${requestId} not found.` })
  if (actor.role === 'company' && vReq.companyId !== actor.companyId) {
    return res.status(403).json({ ok: false, error: `Ownership guard: belongs to ${vReq.company}.` })
  }

  vReq.status = decision
  vReq.updatedAt = nowStr().slice(0, 16)
  vReq.respondedBy = actor.name
  vReq.explanation = explanation || `Confirmed by ${actor.name}.`

  const statusMap = {
    'Confirmed by Issuer': ['Verified', 98],
    'Rejected by Issuer': ['Flagged', 15],
    'Clarification Requested': ['Pending', 65],
  }
  const mapped = statusMap[decision]
  if (mapped) {
    for (const o of state.offers) {
      if (o.id === vReq.offerId) {
        o.status = mapped[0]
        o.trustScore = mapped[1]
        o.notes = `${decision} by ${actor.name}: ${vReq.explanation}`
      }
    }
  }

  appendAudit(state, actor, decision, `${vReq.offerId} (${vReq.company})`)
  saveDb(state)
  return res.json({ ok: true, state })
})

app.post('/api/consents', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canManageConsent')) {
    return res.status(403).json({ ok: false, error: 'Only Candidates can grant consent.' })
  }

  const payload = req.body || {}
  const scopes = filterAllowedScopes(payload.allowedScopes)
  const recipient = sanitizeText(payload.recipientName, 120)
  const offerId = sanitizeText(payload.offerId, 40)
  if (!recipient || !offerId || scopes.length === 0) {
    return res.status(400).json({ ok: false, error: 'Recipient, offer ID, and valid scopes are required.' })
  }

  const state = loadDb()
  const newConsent = {
    id: `CON-${Math.floor(310 + Math.random() * 680)}`,
    candidateId: actor.id,
    recipientName: recipient,
    recipientRole: 'hr',
    offerId,
    allowedScopes: scopes,
    status: 'Active',
    grantedAt: nowStr().slice(0, 16),
    expiresAt: sanitizeText(payload.expiresAt, 20) || '2026-12-15',
  }
  state.consentRecords = [newConsent, ...state.consentRecords]
  appendAudit(state, actor, 'Granted Granular Consent', `${offerId} -> ${recipient}`)
  saveDb(state)
  return res.status(201).json({ ok: true, state, consent: newConsent })
})

app.post('/api/consents/:consentId/toggle', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canManageConsent')) {
    return res.status(403).json({ ok: false, error: 'Only Candidates can manage consent.' })
  }

  const { consentId } = req.params
  const state = loadDb()
  const target = state.consentRecords.find((c) => c.id === consentId)
  if (!target) return res.status(404).json({ ok: false, error: 'Consent record not found.' })

  const nextStatus = target.status === 'Active' ? 'Revoked' : 'Active'
  target.status = nextStatus
  appendAudit(
    state,
    actor,
    nextStatus === 'Active' ? 'Granted Consent' : 'Revoked Consent',
    target.recipientName,
  )
  saveDb(state)
  return res.json({ ok: true, state, nextStatus })
})

app.post('/api/access-history', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })

  const payload = req.body || {}
  const offerId = sanitizeText(payload.offerId, 40)
  const fieldRequested = sanitizeText(payload.fieldRequested, 120)
  const outcome = sanitizeText(payload.outcome, 30)

  const state = loadDb()
  const entry = {
    id: `ACC-${Math.floor(110 + Math.random() * 880)}`,
    actor: `${actor.name} (${actor.roleLabel})`,
    offerId,
    fieldRequested,
    outcome,
    timestamp: nowStr().slice(0, 16),
  }
  state.accessHistory = [entry, ...(state.accessHistory || [])]
  appendAudit(state, actor, `Access ${outcome}`, `${offerId} (${fieldRequested})`)
  saveDb(state)
  return res.status(201).json({ ok: true, state, entry })
})

app.post('/api/fraud-reports', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canSubmitFraudReport')) {
    return res.status(403).json({ ok: false, error: 'Permission denied.' })
  }

  const payload = req.body || {}
  const targetEntity = sanitizeText(payload.targetEntity, 120)
  const reason = sanitizeText(payload.reason, 500)
  if (!targetEntity || !reason) {
    return res.status(400).json({ ok: false, error: 'Target entity and reason are required.' })
  }

  const state = loadDb()
  const reportId = `FR-${Math.floor(510 + Math.random() * 480)}`
  const newReport = {
    id: reportId,
    offerId: sanitizeText(payload.offerId, 40) || 'N/A',
    targetEntity,
    domain: sanitizeDomain(payload.domain) || 'suspicious-domain.example',
    category: sanitizeText(payload.category, 80) || 'Other',
    reportedBy: actor.name,
    severity: 'High',
    reason,
    evidenceRef: sanitizeText(payload.evidenceRef, 200) || 'None provided',
    status: 'Report Received',
    workflowStage: 'Submitted',
    investigationNotes: [],
    partyResponse: '',
    findingSummary: '',
    createdAt: nowStr().slice(0, 16),
    updatedAt: nowStr().slice(0, 16),
  }
  state.fraudReports = [newReport, ...(state.fraudReports || [])]

  const evFile = payload.evidenceFile
  if (evFile && typeof evFile === 'object' && evFile.fileName) {
    state.evidenceLocker = [
      {
        id: `EV-${Math.floor(810 + Math.random() * 180)}`,
        fileName: sanitizeText(evFile.fileName, 120),
        fileType: sanitizeText(evFile.fileType, 60) || 'application/octet-stream',
        fileSize: sanitizeText(evFile.fileSize, 30) || 'N/A',
        uploadTimestamp: nowStr().slice(0, 16),
        relatedReportId: reportId,
        uploadedBy: actor.name,
        reviewStatus: 'Pending Review',
      },
      ...(state.evidenceLocker || []),
    ]
  }

  appendAudit(state, actor, 'Submitted Fraud Report', `${reportId} (${targetEntity})`)
  saveDb(state)
  return res.status(201).json({ ok: true, state, report: newReport })
})

app.post('/api/fraud-reports/:reportId/workflow', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })
  if (!hasPermission(actor.role, 'canReviewFraudReport')) {
    return res.status(403).json({ ok: false, error: 'Only TrustHire Admin can update investigations.' })
  }

  const { reportId } = req.params
  const payload = req.body || {}
  const state = loadDb()
  const rep = state.fraudReports.find((r) => r.id === reportId)
  if (!rep) return res.status(404).json({ ok: false, error: `Report ${reportId} not found.` })

  const noteText = sanitizeText(payload.noteText, 500)
  if (noteText) {
    rep.investigationNotes = rep.investigationNotes || []
    rep.investigationNotes.push({
      id: `NOTE-${Math.floor(100 + Math.random() * 890)}`,
      author: actor.name,
      text: noteText,
      timestamp: nowStr().slice(0, 16),
    })
  }

  if (payload.nextStatus) rep.status = sanitizeText(payload.nextStatus, 60)
  if (payload.workflowStage) rep.workflowStage = sanitizeText(payload.workflowStage, 60)
  if (payload.findingSummary) rep.findingSummary = sanitizeText(payload.findingSummary, 300)
  rep.updatedAt = nowStr().slice(0, 16)

  if (payload.evidenceId) {
    for (const ev of state.evidenceLocker || []) {
      if (ev.id === payload.evidenceId) {
        ev.reviewStatus = sanitizeText(payload.evidenceReviewStatus, 60) || 'Reviewed'
      }
    }
  }

  appendAudit(state, actor, `Updated Report -> ${rep.status}`, `${reportId} (${rep.targetEntity})`)
  saveDb(state)
  return res.json({ ok: true, state })
})

app.post('/api/fraud-reports/:reportId/response', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })

  const { reportId } = req.params
  const payload = req.body || {}
  const respText = sanitizeText(payload.responseText, 400)
  const isAppeal = Boolean(payload.isAppeal)
  if (!respText) return res.status(400).json({ ok: false, error: 'Response text is required.' })

  const state = loadDb()
  const rep = state.fraudReports.find((r) => r.id === reportId)
  if (!rep) return res.status(404).json({ ok: false, error: `Report ${reportId} not found.` })

  rep.partyResponse = `${actor.name}: ${respText}`
  if (isAppeal) {
    rep.status = 'Appeal Pending'
    rep.workflowStage = 'Appeal'
  } else {
    rep.workflowStage = 'Response Opportunity'
  }
  rep.updatedAt = nowStr().slice(0, 16)

  appendAudit(
    state,
    actor,
    isAppeal ? 'Submitted Appeal' : 'Submitted Party Response',
    `${reportId} (${rep.targetEntity})`,
  )
  saveDb(state)
  return res.json({ ok: true, state })
})

app.post('/api/offer-dna', (req, res) => {
  const actor = getActor(req)
  if (!actor) return res.status(401).json({ ok: false, error: 'Missing or invalid X-Demo-Role.' })

  const payload = req.body || {}
  const state = loadDb()
  const newRec = {
    id: `DNA-REC-${Math.floor(210 + Math.random() * 780)}`,
    fileName: sanitizeText(payload.fileName, 120),
    fileSizeFormatted: sanitizeText(payload.fileSizeFormatted, 30),
    uploadedAt: sanitizeText(payload.uploadedAt, 40) || nowStr(),
    sha256: sanitizeText(payload.sha256, 80),
    verificationStatus: sanitizeText(payload.verificationStatus, 40) || 'Pending',
    normalizedText: sanitizeText(payload.normalizedText, 2000),
    extractedFields: payload.extractedFields || {},
  }
  state.offerDnaRecords = [newRec, ...(state.offerDnaRecords || [])]
  appendAudit(state, actor, 'Saved Offer DNA Fingerprint', `${newRec.id} (${newRec.fileName})`)
  saveDb(state)
  return res.status(201).json({ ok: true, state, record: newRec })
})

export default app
