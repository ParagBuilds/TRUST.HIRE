import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquareWarning,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import { isConsentCurrentlyActive } from '../../utils/security'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import { EmptyState } from '../ui/States'

const REQ_STATUS_BADGE = {
  Pending: 'pending',
  'Confirmed by Issuer': 'verified',
  Approved: 'verified',
  'Rejected by Issuer': 'flagged',
  'Clarification Requested': 'accent',
}

export default function VerificationProtocolPanel({ mode = 'requests' }) {
  const {
    demoState,
    currentUser,
    can,
    requestVerification,
    respondVerification,
    recordAccessAttempt,
  } = useDemo()

  const role = currentUser?.role || 'candidate'
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  // Candidate: Request Company Verification modal state
  const [reqModalOpen, setReqModalOpen] = useState(false)
  const [selectedOfferId, setSelectedOfferId] = useState(
    demoState.offers[0]?.id || '',
  )
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    demoState.companies[0]?.id || '',
  )
  const [reqNotes, setReqNotes] = useState('')

  // Company: Respond + Confirmation dialog state
  const [activeRequest, setActiveRequest] = useState(null)
  const [decision, setDecision] = useState('Confirmed by Issuer')
  const [explanation, setExplanation] = useState('')
  const [confirmStep, setConfirmStep] = useState(false)

  // HR: Selected offer for permitted report + audit history
  const [selectedHrOffer, setSelectedHrOffer] = useState(
    demoState.offers[0] || null,
  )

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return demoState.verificationRequests.filter((req) => {
      const matchesStatus =
        statusFilter === 'All' || req.status === statusFilter
      const matchesQuery =
        !q ||
        req.id.toLowerCase().includes(q) ||
        req.offerId.toLowerCase().includes(q) ||
        req.company.toLowerCase().includes(q) ||
        req.candidateName.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [demoState.verificationRequests, searchQuery, statusFilter])

  const filteredHrOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return demoState.offers.filter((o) => {
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter
      const matchesQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.company.toLowerCase().includes(q) ||
        o.role.toLowerCase().includes(q) ||
        o.candidateName.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [demoState.offers, searchQuery, statusFilter])

  const handleCandidateSubmitRequest = (e) => {
    e.preventDefault()
    const res = requestVerification(selectedOfferId, reqNotes, selectedCompanyId)
    if (res.ok) {
      setReqNotes('')
      setReqModalOpen(false)
    }
  }

  const handleCompanyConfirmResponse = () => {
    if (!activeRequest) return
    const res = respondVerification(activeRequest.id, decision, explanation)
    if (res.ok) {
      setActiveRequest(null)
      setExplanation('')
      setConfirmStep(false)
    }
  }

  // HR Candidate Verification View
  if (mode === 'hr-verification') {
    const activeConsent = selectedHrOffer
      ? demoState.consentRecords.find(
          (c) =>
            isConsentCurrentlyActive(c) &&
            c.offerId === selectedHrOffer.id &&
            c.recipientRole === 'hr',
        )
      : null
    const isPermitted = Boolean(activeConsent)
    const allowedScopes = Array.isArray(activeConsent?.allowedScopes)
      ? activeConsent.allowedScopes
      : []
    const canSeeComp = allowedScopes.includes('compensationDetails')
    const canSeeRole = allowedScopes.includes('jobRole')
    const canSeeJoining = allowedScopes.includes('joiningDate')
    const canSeeCompanyConf = allowedScopes.includes('companyConfirmation')

    const relatedRequest = selectedHrOffer
      ? demoState.verificationRequests.find(
          (r) => r.offerId === selectedHrOffer.id,
        )
      : null
    const relatedAudit = selectedHrOffer
      ? demoState.auditLogs.filter((log) =>
          log.target.includes(selectedHrOffer.id),
        )
      : []

    return (
      <div className="space-y-6">
        <Card>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                HR Candidate Verification
              </h2>
              <p className="text-xs text-[#A3A3A3]">
                Search offers to inspect permitted verification reports, issuer
                confirmation status, and audit history.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[#A3A3A3]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search offer ID, company..."
                  className="w-52 rounded-xl border border-[#262626] bg-[#0B0B0B] py-1.5 pr-3 pl-8 text-xs text-white placeholder-[#A3A3A3]/60 focus:border-[#FACC15] focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 text-xs text-white focus:border-[#FACC15] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Verified">Verified</option>
                <option value="Pending">Pending</option>
                <option value="Flagged">Flagged</option>
              </select>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-5">
              {filteredHrOffers.length === 0 ? (
                <EmptyState
                  title="No matching offers"
                  actionLabel="Reset Search"
                  onAction={() => {
                    setSearchQuery('')
                    setStatusFilter('All')
                  }}
                />
              ) : (
                filteredHrOffers.map((offer) => {
                  const active = selectedHrOffer?.id === offer.id
                  return (
                    <button
                      key={offer.id}
                      type="button"
                      onClick={() => setSelectedHrOffer(offer)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-[#FACC15] bg-[#FACC15]/10'
                          : 'border-[#262626] bg-[#0B0B0B] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#FACC15]">
                          {offer.id}
                        </span>
                        <Badge
                          variant={
                            offer.status === 'Verified'
                              ? 'verified'
                              : offer.status === 'Flagged'
                                ? 'flagged'
                                : 'pending'
                          }
                        >
                          {offer.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {offer.company}
                      </p>
                      <p className="text-xs text-[#A3A3A3]">
                        {offer.candidateName} &bull; {offer.role}
                      </p>
                    </button>
                  )
                })
              )}
            </div>

            <div className="lg:col-span-7">
              {selectedHrOffer ? (
                <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#FACC15]">
                        {selectedHrOffer.id}
                      </p>
                      <h3 className="text-base font-bold text-white">
                        {selectedHrOffer.company}
                      </h3>
                    </div>
                    <Badge
                      variant={
                        REQ_STATUS_BADGE[relatedRequest?.status] ||
                        (selectedHrOffer.status === 'Verified'
                          ? 'verified'
                          : 'pending')
                      }
                    >
                      {relatedRequest?.status || selectedHrOffer.status}
                    </Badge>
                  </div>

                  {!isPermitted ? (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-4 text-xs text-[#FFE45C]">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                      <div>
                        <p className="font-semibold">
                          Candidate Consent Required
                        </p>
                        <p className="mt-1 text-[#A3A3A3]">
                          Grant active HR consent in the Candidate Consent
                          Center to inspect full compensation and offer details.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-[#A3A3A3]">Candidate</p>
                          <p className="font-semibold text-white">
                            {selectedHrOffer.candidateName}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#A3A3A3]">Job Role</p>
                          <p className="font-semibold text-white">
                            {canSeeRole
                              ? selectedHrOffer.role
                              : 'Restricted by Consent'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#A3A3A3]">Issuer Confirmation</p>
                          <p className="font-semibold text-[#22C55E]">
                            {canSeeCompanyConf
                              ? relatedRequest?.status || selectedHrOffer.status
                              : 'Restricted by Consent'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#A3A3A3]">Joining Date</p>
                          <p className="font-mono text-white">
                            {canSeeJoining
                              ? selectedHrOffer.date
                              : 'Restricted by Consent'}
                          </p>
                        </div>
                        <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#171717] p-3">
                          <div>
                            <p className="text-[#A3A3A3]">
                              Compensation Details
                            </p>
                            <p
                              className={`font-semibold ${
                                canSeeComp ? 'text-white' : 'text-[#EF4444]'
                              }`}
                            >
                              {canSeeComp
                                ? selectedHrOffer.compensation
                                : 'Restricted — Not Permitted by Candidate'}
                            </p>
                          </div>
                          {!canSeeComp && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() =>
                                recordAccessAttempt(
                                  selectedHrOffer.id,
                                  'Compensation details',
                                  'Denied',
                                )
                              }
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Attempt View Compensation
                            </Button>
                          )}
                        </div>
                      </div>

                      {relatedRequest?.explanation && (
                        <div className="rounded-lg border border-white/10 bg-[#171717] p-3 text-xs">
                          <p className="font-semibold text-white">
                            Issuer Response Note
                          </p>
                          <p className="mt-1 text-[#A3A3A3]">
                            {relatedRequest.explanation}
                          </p>
                        </div>
                      )}

                      <div>
                        <p className="mb-2 text-xs font-semibold text-white">
                          Relevant Audit History
                        </p>
                        {relatedAudit.length === 0 ? (
                          <p className="text-xs text-[#A3A3A3]">
                            No audit entries recorded for this offer yet.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {relatedAudit.map((log) => (
                              <div
                                key={log.id}
                                className="flex items-center justify-between rounded-lg border border-white/10 bg-[#171717] px-3 py-2 text-[11px]"
                              >
                                <span className="text-white">
                                  <strong className="text-[#FACC15]">
                                    {log.actor}
                                  </strong>{' '}
                                  &bull; {log.action}
                                </span>
                                <span className="font-mono text-[#A3A3A3]">
                                  {log.timestamp}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </Card>
      </div>
    )
  }

  // Candidate & Company Verification Protocol View
  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {role === 'company'
                ? 'Incoming Company Verification Requests'
                : 'Company Verification Protocol'}
            </h2>
            <p className="text-xs text-[#A3A3A3]">
              {role === 'company'
                ? 'Confirm, reject, or request clarification on offers issued by your company (Demo).'
                : 'Request official confirmation from registered issuing companies and track responses.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {can('canRequestVerification') && (
              <Button size="sm" onClick={() => setReqModalOpen(true)}>
                <Send className="h-3.5 w-3.5" />
                Request Company Verification
              </Button>
            )}
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[#A3A3A3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search request ID, offer, company..."
              className="w-56 rounded-xl border border-[#262626] bg-[#0B0B0B] py-1.5 pr-3 pl-8 text-xs text-white placeholder-[#A3A3A3]/60 focus:border-[#FACC15] focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 text-xs text-white focus:border-[#FACC15] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed by Issuer">Confirmed by Issuer</option>
            <option value="Rejected by Issuer">Rejected by Issuer</option>
            <option value="Clarification Requested">
              Clarification Requested
            </option>
          </select>
        </div>

        {/* Requests List */}
        {filteredRequests.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No verification requests found"
              description="Try clearing your filters or submit a new verification request."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery('')
                setStatusFilter('All')
              }}
            />
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filteredRequests.map((req) => {
              const isOwnCompany =
                role !== 'company' || req.companyId === currentUser?.companyId
              return (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#FACC15]">
                        {req.id} &bull; {req.offerId}
                      </span>
                      <Badge variant={REQ_STATUS_BADGE[req.status] || 'pending'}>
                        {req.status}
                      </Badge>
                      {role === 'company' && !isOwnCompany && (
                        <Badge variant="neutral">
                          <Lock className="h-3 w-3" />
                          Other Company
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {req.company} &mdash; {req.roleTitle || 'Offer Record'} (
                      {req.candidateName})
                    </p>
                    <p className="text-xs text-[#A3A3A3]">
                      Requested by {req.requestedBy} &bull; {req.createdAt}
                    </p>
                    {req.explanation && (
                      <p className="mt-1 rounded-lg border border-white/10 bg-[#171717] px-3 py-1.5 text-xs text-white">
                        <strong>Issuer Note:</strong> {req.explanation}
                      </p>
                    )}
                  </div>

                  {can('canConfirmOffer') && (
                    <div className="shrink-0">
                      {isOwnCompany ? (
                        <Button
                          size="sm"
                          variant={
                            req.status === 'Pending' ||
                            req.status === 'Clarification Requested'
                              ? 'primary'
                              : 'outline'
                          }
                          onClick={() => {
                            setActiveRequest(req)
                            setDecision('Confirmed by Issuer')
                            setExplanation('')
                            setConfirmStep(false)
                          }}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Review &amp; Respond
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] text-[#A3A3A3]">
                          <Lock className="h-3 w-3" />
                          Not Issued by {currentUser?.name}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        <p className="mt-5 text-[11px] text-[#A3A3A3]">
          Demo Notice: Fictional companies are used for workflow demonstration
          and have not undergone real-world legal verification.
        </p>
      </Card>

      {/* Candidate: Request Company Verification Modal */}
      <Modal
        isOpen={reqModalOpen}
        onClose={() => setReqModalOpen(false)}
        title="Request Company Verification"
        subtitle="Select an offer and the registered issuing company to notify."
      >
        <form onSubmit={handleCandidateSubmitRequest} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A3A3A3]">
              Select Offer
            </label>
            <select
              value={selectedOfferId}
              onChange={(e) => setSelectedOfferId(e.target.value)}
              className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white focus:border-[#FACC15] focus:outline-none"
            >
              {demoState.offers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} — {o.role} ({o.company})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A3A3A3]">
              Registered Issuing Company (Demo Registry)
            </label>
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white focus:border-[#FACC15] focus:outline-none"
            >
              {demoState.companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.domain})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A3A3A3]">
              Notes for Issuing Company
            </label>
            <textarea
              rows={3}
              value={reqNotes}
              onChange={(e) => setReqNotes(e.target.value)}
              placeholder="e.g. Please confirm signatory and compensation details."
              className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReqModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              <Send className="h-3.5 w-3.5" />
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Company: Respond & Confirmation Dialog Modal */}
      <Modal
        isOpen={Boolean(activeRequest)}
        onClose={() => {
          setActiveRequest(null)
          setConfirmStep(false)
        }}
        title={
          activeRequest
            ? `Respond to ${activeRequest.id} (${activeRequest.offerId})`
            : ''
        }
        subtitle={
          activeRequest
            ? `${activeRequest.company} • Candidate: ${activeRequest.candidateName}`
            : ''
        }
      >
        {activeRequest && !confirmStep && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                {
                  id: 'Confirmed by Issuer',
                  label: 'Confirm Issued',
                  icon: CheckCircle2,
                },
                {
                  id: 'Clarification Requested',
                  label: 'Clarification',
                  icon: MessageSquareWarning,
                },
                {
                  id: 'Rejected by Issuer',
                  label: 'Reject Issuance',
                  icon: XCircle,
                },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDecision(id)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-colors ${
                    decision === id
                      ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]'
                      : 'border-[#262626] bg-[#0B0B0B] text-[#A3A3A3] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3A3A3]">
                Explanation / Official Response Note
              </label>
              <textarea
                rows={3}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Provide context for the candidate and HR verification report..."
                className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveRequest(null)}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={() => setConfirmStep(true)}>
                Continue to Confirm
              </Button>
            </div>
          </div>
        )}

        {activeRequest && confirmStep && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-[#FACC15]/30 bg-[#FACC15]/10 p-4 text-xs text-[#FFE45C]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]" />
              <div>
                <p className="font-bold">Confirm Official Issuer Decision</p>
                <p className="mt-1">
                  You are about to mark <strong>{activeRequest.offerId}</strong>{' '}
                  as <strong>{decision}</strong>. This action will be recorded in
                  the append-only audit trail and update Candidate &amp; HR
                  dashboards.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmStep(false)}
              >
                Back
              </Button>
              <Button size="sm" onClick={handleCompanyConfirmResponse}>
                Submit Official Response
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
