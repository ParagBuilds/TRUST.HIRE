import { useState } from 'react'
import {
  Activity,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { EmptyState } from '../ui/States'
import ErrorBoundary from '../ui/ErrorBoundary'
import OfferDnaWorkspace from '../offerDna/OfferDnaWorkspace'
import VerificationProtocolPanel from '../verification/VerificationProtocolPanel'
import TrustPassportPanel from '../passport/TrustPassportPanel'
import ConsentControlPanel from '../consent/ConsentControlPanel'
import SalaryMirrorPanel from '../salary/SalaryMirrorPanel'
import FraudReportingAndEvidencePanel from '../fraud/FraudReportingAndEvidencePanel'
import FraudRadarAndAdminPanel from '../fraud/FraudRadarAndAdminPanel'
import OfferTable from './OfferTable'

export default function DashboardSubpage({
  activeTab,
  offers,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onInspectOffer,
  onResetFilters,
  onOpenCreateOffer,
}) {
  const {
    demoState,
    currentUser,
    can,
    confirmOffer,
    requestVerification,
    toggleConsent,
    submitFraudReport,
    resolveFraudReport,
  } = useDemo()

  const [fraudEntity, setFraudEntity] = useState('')
  const [fraudDomain, setFraudDomain] = useState('')
  const [fraudReason, setFraudReason] = useState('')

  // 0. Offer DNA & Document Intelligence Workspace
  if (activeTab === 'Offer DNA') {
    return (
      <ErrorBoundary>
        <OfferDnaWorkspace />
      </ErrorBoundary>
    )
  }

  // 0b. Company Verification Protocol (Candidate, Company, HR)
  if (activeTab === 'Candidate Verification') {
    return (
      <ErrorBoundary>
        <VerificationProtocolPanel mode="hr-verification" />
      </ErrorBoundary>
    )
  }

  if (activeTab === 'Verification' || activeTab === 'Verification Requests') {
    return (
      <ErrorBoundary>
        <VerificationProtocolPanel mode="requests" />
      </ErrorBoundary>
    )
  }

  // 0c. Trust Passport, Consent Control Center, and Salary Mirror
  if (activeTab === 'Trust Passport') {
    return (
      <ErrorBoundary>
        <TrustPassportPanel />
      </ErrorBoundary>
    )
  }

  if (activeTab === 'Consent Center' || activeTab === 'Shared Reports') {
    return (
      <ErrorBoundary>
        <ConsentControlPanel hrSharedOnly={activeTab === 'Shared Reports'} />
      </ErrorBoundary>
    )
  }

  if (activeTab === 'Salary Mirror') {
    return (
      <ErrorBoundary>
        <SalaryMirrorPanel />
      </ErrorBoundary>
    )
  }

  if (activeTab === 'Report Fraud' || activeTab === 'Evidence Review') {
    return (
      <ErrorBoundary>
        <FraudReportingAndEvidencePanel
          mode={activeTab === 'Report Fraud' ? 'report' : 'evidence'}
        />
      </ErrorBoundary>
    )
  }

  if (
    ['Fraud Alerts', 'Fraud Reports', 'Risk Registry', 'Appeals'].includes(
      activeTab,
    )
  ) {
    return (
      <ErrorBoundary>
        <FraudRadarAndAdminPanel activeTab={activeTab} />
      </ErrorBoundary>
    )
  }

  // 1. Offer-centric tabs
  if (['My Offers', 'Offer Checks', 'Issued Offers'].includes(activeTab)) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {activeTab}
            </h2>
            <p className="text-xs text-[#A3A3A3]">
              {currentUser.name} ({currentUser.roleLabel}) &bull; Demo Mode
            </p>
          </div>
          {can('canCreateOffer') && (
            <Button size="sm" onClick={onOpenCreateOffer}>
              + {currentUser.role === 'company' ? 'Issue Offer' : 'Submit Offer'}
            </Button>
          )}
        </div>

        <OfferTable
          offers={offers}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
          onInspectOffer={onInspectOffer}
          onConfirmOffer={confirmOffer}
          canConfirm={can('canConfirmOffer')}
          onResetFilters={onResetFilters}
        />
      </div>
    )
  }

  // 2. Verification Requests / Verification tab
  if (activeTab === 'Verification Requests' || activeTab === 'Verification') {
    const requests = demoState.verificationRequests
    return (
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {activeTab}
            </h2>
            <p className="text-xs text-[#A3A3A3]">
              Shared verification queue across Candidate, HR, and Company
            </p>
          </div>
          <Badge variant="demo">Live Demo State</Badge>
        </div>

        {requests.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="No verification requests" />
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#FACC15]">
                      {req.offerId}
                    </span>
                    <Badge
                      variant={req.status === 'Approved' ? 'verified' : 'pending'}
                    >
                      {req.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {req.company} — {req.candidateName}
                  </p>
                  <p className="text-xs text-[#A3A3A3]">
                    Requested by {req.requestedBy} &bull; {req.createdAt}
                  </p>
                </div>

                {can('canConfirmOffer') && req.status === 'Pending' && (
                  <Button size="sm" onClick={() => confirmOffer(req.offerId)}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirm Offer
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    )
  }

  // 3. Consent Center & HR Shared Reports
  if (activeTab === 'Consent Center' || activeTab === 'Shared Reports') {
    const records =
      activeTab === 'Shared Reports'
        ? demoState.consentRecords.filter((c) => c.status === 'Active')
        : demoState.consentRecords

    return (
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#22C55E]/15 text-[#22C55E]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {activeTab}
              </h2>
              <p className="text-xs text-[#A3A3A3]">
                {activeTab === 'Shared Reports'
                  ? 'Only reports with Active Candidate Consent are visible to HR.'
                  : 'Grant or revoke HR & Company access to your Trust Passport.'}
              </p>
            </div>
          </div>
          <Badge variant="verified">Zero-Trust Consent</Badge>
        </div>

        {records.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No active shared reports"
              description="Candidates have not granted active consent to view reports."
            />
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-white">
                    {rec.recipientName}
                  </p>
                  <p className="text-xs text-[#A3A3A3]">
                    Offer {rec.offerId} &bull; {rec.scope} &bull; Expires{' '}
                    {rec.expiresAt}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <Badge
                    variant={rec.status === 'Active' ? 'verified' : 'flagged'}
                  >
                    {rec.status}
                  </Badge>
                  {can('canManageConsent') && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleConsent(rec.id)}
                    >
                      {rec.status === 'Active' ? 'Revoke' : 'Grant'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    )
  }

  // 4. Salary Mirror
  if (activeTab === 'Salary Mirror') {
    return (
      <Card>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Salary Mirror Benchmarks
              </h2>
              <p className="text-xs text-[#A3A3A3]">
                Anonymized compensation bands to spot unrealistic scam bait (Demo)
              </p>
            </div>
          </div>
          <Badge variant="demo">Demo Data</Badge>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {demoState.salaryRecords.map((sal) => (
            <div
              key={sal.id}
              className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4"
            >
              <p className="text-sm font-bold text-white">{sal.role}</p>
              <p className="text-xs text-[#FACC15]">{sal.level}</p>
              <div className="mt-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#A3A3A3]">Min</span>
                  <span className="text-white">{sal.marketMin}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A3A3A3]">Median</span>
                  <span className="font-bold text-[#22C55E]">{sal.marketMedian}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A3A3A3]">Max</span>
                  <span className="text-white">{sal.marketMax}</span>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-[#A3A3A3]">{sal.sampleSize}</p>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  // 5. Report Fraud / Fraud Reports / Fraud Alerts / Evidence Review
  if (
    ['Report Fraud', 'Fraud Reports', 'Fraud Alerts', 'Evidence Review'].includes(
      activeTab,
    )
  ) {
    const handleFraudSubmit = (e) => {
      e.preventDefault()
      const res = submitFraudReport({
        targetEntity: fraudEntity,
        domain: fraudDomain,
        reason: fraudReason,
      })
      if (res.ok) {
        setFraudEntity('')
        setFraudDomain('')
        setFraudReason('')
      }
    }

    return (
      <div className="space-y-6">
        {can('canSubmitFraudReport') && (
          <Card>
            <div className="flex items-center gap-2.5">
              <Flag className="h-5 w-5 text-[#EF4444]" />
              <h2 className="font-display text-lg font-bold text-white">
                Submit Demo Fraud Report
              </h2>
            </div>
            <form
              onSubmit={handleFraudSubmit}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
            >
              <input
                type="text"
                value={fraudEntity}
                onChange={(e) => setFraudEntity(e.target.value)}
                placeholder="Suspicious Company / Entity"
                className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3.5 py-2 text-xs text-white placeholder-[#A3A3A3]/60 focus:border-[#FACC15] focus:outline-none"
              />
              <input
                type="text"
                value={fraudDomain}
                onChange={(e) => setFraudDomain(e.target.value)}
                placeholder="Domain (e.g. fake-hr.xyz)"
                className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3.5 py-2 text-xs text-white placeholder-[#A3A3A3]/60 focus:border-[#FACC15] focus:outline-none"
              />
              <input
                type="text"
                value={fraudReason}
                onChange={(e) => setFraudReason(e.target.value)}
                placeholder="Reason (e.g. asked for deposit)"
                className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3.5 py-2 text-xs text-white placeholder-[#A3A3A3]/60 focus:border-[#FACC15] focus:outline-none"
              />
              <div className="sm:col-span-3">
                <Button type="submit" variant="danger" size="sm">
                  Submit Fraud Report
                </Button>
              </div>
            </form>
          </Card>
        )}

        <Card>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">
              Fraud Reports &amp; Alerts
            </h3>
            <Badge variant="demo">Demo Records</Badge>
          </div>
          <div className="mt-4 space-y-3">
            {demoState.fraudReports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#EF4444]">
                      {rep.id}
                    </span>
                    <Badge
                      variant={
                        rep.status === 'Confirmed Scam'
                          ? 'flagged'
                          : rep.status === 'Dismissed'
                            ? 'neutral'
                            : 'pending'
                      }
                    >
                      {rep.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {rep.targetEntity} ({rep.domain})
                  </p>
                  <p className="text-xs text-[#A3A3A3]">{rep.reason}</p>
                </div>

                {can('canReviewFraudReport') && rep.status === 'Under Review' && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() =>
                        resolveFraudReport(rep.id, 'Confirmed Scam')
                      }
                    >
                      Confirm Scam
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => resolveFraudReport(rep.id, 'Dismissed')}
                    >
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    )
  }

  // 6. Audit Logs / Audit History
  if (activeTab === 'Audit Logs' || activeTab === 'Audit History') {
    return (
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-[#FACC15]" />
            <h2 className="font-display text-lg font-bold text-white">
              {activeTab}
            </h2>
          </div>
          <Badge variant="demo">Persistent Trail</Badge>
        </div>

        <div className="mt-5 space-y-2.5">
          {demoState.auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[#262626] bg-[#0B0B0B] px-4 py-3 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <span className="font-semibold text-[#FACC15]">{log.actor}</span>{' '}
                <span className="text-[#A3A3A3]">({log.actorRole})</span>{' '}
                <span className="font-medium text-white">{log.action}</span>{' '}
                <span className="text-[#A3A3A3]">&rarr; {log.target}</span>
              </div>
              <span className="font-mono text-[11px] text-[#A3A3A3]">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  // 7. Offer DNA, Trust Passport, Risk Registry, Company Profile, Appeals
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15]">
            {activeTab === 'Offer DNA' ? (
              <Dna className="h-5 w-5" />
            ) : activeTab === 'Risk Registry' ? (
              <ShieldAlert className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {activeTab}
            </h2>
            <p className="text-xs text-[#A3A3A3]">
              Interactive Demo View for {currentUser.name} ({currentUser.roleLabel})
            </p>
          </div>
        </div>
        <Badge variant="demo">Demo Mode</Badge>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {demoState.companies.map((comp) => (
          <div
            key={comp.id}
            className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-white">{comp.name}</p>
              <Badge
                variant={
                  comp.registryStatus === 'Verified' ? 'verified' : 'flagged'
                }
              >
                {comp.registryStatus}
              </Badge>
            </div>
            <p className="mt-1 font-mono text-xs text-[#A3A3A3]">
              {comp.domain}
            </p>
            <p className="mt-2 text-xs text-[#FACC15]">
              Trust Score: {comp.trustScore}/100
            </p>
          </div>
        ))}
      </div>

      {can('canRequestVerification') && offers[0] && (
        <div className="mt-5">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              requestVerification(
                offers[0].id,
                `Requested from ${activeTab} view`,
              )
            }
          >
            Request Verification for {offers[0].id}
          </Button>
        </div>
      )}
    </Card>
  )
}
