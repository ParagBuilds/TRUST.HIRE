import { beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { DEMO_PROFILES, createInitialDemoState } from '../src/demo/demoSeed.js'
import {
  confirmDemoOffer,
  createDemoOffer,
  grantDemoConsent,
  requestDemoVerification,
  respondToVerificationRequest,
  submitDemoFraudReport,
  toggleDemoConsent,
  updateFraudReportWorkflow,
} from '../src/demo/demoEngine.js'

describe('Demo Engine Cross-Role Workflows', () => {
  let state

  beforeEach(() => {
    state = createInitialDemoState()
  })

  it('enforces permissions: HR cannot create or confirm offers', () => {
    const resCreate = createDemoOffer(state, DEMO_PROFILES.hr, {
      company: 'TestCo',
      roleTitle: 'Dev',
    })
    assert.equal(resCreate.ok, false)

    const resConfirm = confirmDemoOffer(state, DEMO_PROFILES.hr, 'TH-2026-1038')
    assert.equal(resConfirm.ok, false)
  })

  it('prevents unrelated companies from confirming or rejecting other companies offers', () => {
    // VR-902 belongs to comp-apex (Apex Cloud Systems), not comp-novatech (NovaTech Solutions)
    const res = respondToVerificationRequest(
      state,
      DEMO_PROFILES.company,
      'VR-902',
      'Confirmed by Issuer',
      'Trying to confirm another company offer',
    )
    assert.equal(res.ok, false)
    assert.match(res.error, /Ownership guard/)
  })

  it('completes Candidate request -> Company confirm -> shared state & audit trail update', () => {
    const reqRes = requestDemoVerification(
      state,
      DEMO_PROFILES.candidate,
      'TH-2026-1038',
      'Please verify',
      'comp-novatech',
    )
    assert.equal(reqRes.ok, true)

    const respRes = respondToVerificationRequest(
      reqRes.state,
      DEMO_PROFILES.company,
      reqRes.request.id,
      'Confirmed by Issuer',
      'Verified by NovaTech HR',
    )
    assert.equal(respRes.ok, true)

    const updatedOffer = respRes.state.offers.find((o) => o.id === 'TH-2026-1038')
    assert.equal(updatedOffer.status, 'Verified')
    assert.ok(
      respRes.state.auditLogs.some((log) => log.action === 'Confirmed by Issuer'),
    )
  })

  it('grants and revokes granular consent for Candidate only', () => {
    const grantRes = grantDemoConsent(state, DEMO_PROFILES.candidate, {
      offerId: 'TH-2026-1041',
      recipientName: 'Sarah Wilson — Horizon Talent Group (Demo)',
      allowedScopes: ['offerAuthenticity', 'jobRole'],
      expiresAt: '2026-12-30',
    })
    assert.equal(grantRes.ok, true)

    const toggleRes = toggleDemoConsent(
      grantRes.state,
      DEMO_PROFILES.candidate,
      grantRes.consent.id,
    )
    assert.equal(toggleRes.ok, true)
    assert.equal(toggleRes.nextStatus, 'Revoked')
  })

  it('supports Fraud Report submission and Admin Fair Risk Registry workflow', () => {
    const reportRes = submitDemoFraudReport(state, DEMO_PROFILES.candidate, {
      targetEntity: 'ScamRecruiters LLC',
      domain: 'scam-recruiters.xyz',
      category: 'Suspicious recruitment payment request',
      reason: 'Asked for training fee',
    })
    assert.equal(reportRes.ok, true)
    assert.equal(reportRes.report.status, 'Report Received')

    // Candidate cannot perform admin review
    const deniedAdmin = updateFraudReportWorkflow(
      reportRes.state,
      DEMO_PROFILES.candidate,
      reportRes.report.id,
      { nextStatus: 'Under Review' },
    )
    assert.equal(deniedAdmin.ok, false)

    // Admin can update status and record finding
    const adminRes = updateFraudReportWorkflow(
      reportRes.state,
      DEMO_PROFILES.admin,
      reportRes.report.id,
      {
        nextStatus: 'Finding Substantiated',
        workflowStage: 'Finding',
        noteText: 'Confirmed payment solicitation.',
        findingSummary: 'Substantiated advance-fee scam.',
      },
    )
    assert.equal(adminRes.ok, true)
    const updated = adminRes.state.fraudReports.find(
      (r) => r.id === reportRes.report.id,
    )
    assert.equal(updated.status, 'Finding Substantiated')
    assert.equal(updated.investigationNotes.length, 1)
  })
})
