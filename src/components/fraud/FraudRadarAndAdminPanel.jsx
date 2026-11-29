import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  Radar,
  Scale,
  ShieldAlert,
} from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

const WORKFLOW_STAGES = [
  'Submitted',
  'Under Investigation',
  'Evidence Reviewed',
  'Response Opportunity',
  'Finding',
  'Appeal',
]

const STATUS_BADGE = {
  'Report Received': 'neutral',
  'Under Review': 'pending',
  'Evidence Reviewed': 'accent',
  'Response Opportunity': 'accent',
  'Finding Substantiated': 'flagged',
  'Finding Not Substantiated': 'verified',
  'Appeal Pending': 'pending',
}

export default function FraudRadarAndAdminPanel({ activeTab }) {
  const {
    demoState,
    currentUser,
    can,
    updateFraudWorkflow,
    submitPartyResponse,
  } = useDemo()

  const [selectedReport, setSelectedReport] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [findingSummary, setFindingSummary] = useState('')
  const [partyResponseText, setPartyResponseText] = useState('')

  // PART C: Explainable Fraud Radar indicators (no unexplained AI scores)
  const radarIndicators = useMemo(() => {
    const dnaRecords = Array.isArray(demoState.offerDnaRecords)
      ? demoState.offerDnaRecords
      : []
    const hashCounts = {}
    dnaRecords.forEach((r) => {
      if (r.sha256) hashCounts[r.sha256] = (hashCounts[r.sha256] || 0) + 1
    })
    const repeatedHashes = Object.values(hashCounts).filter((c) => c > 1).length

    const entityCounts = {}
    demoState.fraudReports.forEach((r) => {
      entityCounts[r.targetEntity] = (entityCounts[r.targetEntity] || 0) + 1
    })
    const repeatedEntities = Object.entries(entityCounts).filter(
      ([, count]) => count > 1,
    )

    const pendingInvestigations = demoState.fraudReports.filter((r) =>
      ['Report Received', 'Under Review', 'Appeal Pending'].includes(r.status),
    ).length

    const flaggedCompanies = demoState.companies.filter(
      (c) => c.registryStatus === 'Flagged',
    ).length

    return [
      {
        title: 'Repeated Document Fingerprints',
        count: repeatedHashes,
        reason:
          repeatedHashes > 0
            ? `${repeatedHashes} SHA-256 fingerprint(s) appear multiple times in Offer DNA history.`
            : 'No repeated SHA-256 fingerprints detected across Offer DNA records.',
        level: repeatedHashes > 0 ? 'warning' : 'success',
      },
      {
        title: 'Multiple Reports on Same Entity',
        count: repeatedEntities.length,
        reason:
          repeatedEntities.length > 0
            ? `Entities with multiple reports: ${repeatedEntities.map(([e]) => e).join(', ')}.`
            : 'Each reported entity currently has a single report.',
        level: repeatedEntities.length > 0 ? 'danger' : 'info',
      },
      {
        title: 'Issuer Identity / Registry Flags',
        count: flaggedCompanies,
        reason: `${flaggedCompanies} entity domain(s) flagged for lookalike or unverified issuer claims.`,
        level: flaggedCompanies > 0 ? 'danger' : 'success',
      },
      {
        title: 'Pending Investigations',
        count: pendingInvestigations,
        reason: `${pendingInvestigations} report(s) are currently awaiting admin review or appeal resolution.`,
        level: pendingInvestigations > 0 ? 'warning' : 'success',
      },
    ]
  }, [demoState])

  const handleAdminAction = (nextStatus, workflowStage) => {
    if (!selectedReport) return
    const res = updateFraudWorkflow(selectedReport.id, {
      nextStatus,
      workflowStage,
      noteText,
      findingSummary,
    })
    if (res.ok) {
      setNoteText('')
      setFindingSummary('')
      setSelectedReport(null)
    }
  }

  const handlePartyResponse = (isAppeal) => {
    if (!selectedReport) return
    const res = submitPartyResponse(
      selectedReport.id,
      partyResponseText,
      isAppeal,
    )
    if (res.ok) {
      setPartyResponseText('')
      setSelectedReport(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* PART C: Explainable Fraud Radar */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Radar className="h-5 w-5 text-[#FACC15]" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Fraud Radar — Explainable Risk Indicators
              </h2>
              <p className="text-xs text-[#A3A3A3]">
                Every indicator states its exact factual reason. No black-box AI
                scores are used.
              </p>
            </div>
          </div>
          <Badge variant="demo">Fair Risk Registry</Badge>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {radarIndicators.map((ind) => (
            <div
              key={ind.title}
              className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-white">{ind.title}</p>
                <Badge
                  variant={
                    ind.level === 'danger'
                      ? 'flagged'
                      : ind.level === 'warning'
                        ? 'pending'
                        : 'verified'
                  }
                >
                  {ind.count}
                </Badge>
              </div>
              <p className="mt-2 text-xs text-[#A3A3A3]">{ind.reason}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* PART D & E: Admin Review & Fair Risk Registry */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-[#FACC15]" />
            <div>
              <h3 className="font-display text-base font-bold text-white">
                {activeTab} — Fair Investigation Workflow
              </h3>
              <p className="text-xs text-[#A3A3A3]">
                Workflow: {WORKFLOW_STAGES.join(' → ')}
              </p>
            </div>
          </div>
          <Badge variant="neutral">
            {demoState.fraudReports.length} Reports
          </Badge>
        </div>

        <div className="mt-5 space-y-3">
          {demoState.fraudReports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#FACC15]">
                    {rep.id}
                  </span>
                  <Badge variant={STATUS_BADGE[rep.status] || 'neutral'}>
                    {rep.status}
                  </Badge>
                  {rep.category && (
                    <Badge variant="neutral">{rep.category}</Badge>
                  )}
                </div>
                <p className="text-sm font-semibold text-white">
                  {rep.targetEntity}{' '}
                  <span className="font-mono text-xs text-[#A3A3A3]">
                    ({rep.domain})
                  </span>
                </p>
                <p className="text-xs text-[#A3A3A3]">{rep.reason}</p>
                {rep.findingSummary && (
                  <p className="mt-1 text-xs text-[#22C55E]">
                    <strong>Finding:</strong> {rep.findingSummary}
                  </p>
                )}
                {rep.partyResponse && (
                  <p className="mt-1 text-xs text-[#FACC15]">
                    <strong>Party Response:</strong> {rep.partyResponse}
                  </p>
                )}
              </div>

              <div className="shrink-0">
                <Button
                  size="sm"
                  variant={can('canReviewFraudReport') ? 'primary' : 'outline'}
                  onClick={() => {
                    setSelectedReport(rep)
                    setFindingSummary(rep.findingSummary || '')
                  }}
                >
                  {can('canReviewFraudReport')
                    ? 'Review & Investigate'
                    : 'Inspect / Respond'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Admin Investigation / Party Response Modal */}
      <Modal
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={
          selectedReport
            ? `Case ${selectedReport.id}: ${selectedReport.targetEntity}`
            : ''
        }
        subtitle={
          selectedReport
            ? `Status: ${selectedReport.status} • Stage: ${selectedReport.workflowStage || 'Submitted'}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedReport && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4">
              <p className="font-semibold text-white">Report Summary</p>
              <p className="mt-1 text-[#A3A3A3]">{selectedReport.reason}</p>
              <p className="mt-2 text-[#A3A3A3]">
                <strong>Evidence Ref:</strong>{' '}
                {selectedReport.evidenceRef || 'None'} &bull;{' '}
                <strong>Updated:</strong>{' '}
                {selectedReport.updatedAt || selectedReport.createdAt}
              </p>
            </div>

            {/* Investigation Notes History */}
            {Array.isArray(selectedReport.investigationNotes) &&
              selectedReport.investigationNotes.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold text-white">
                    Investigation Notes
                  </p>
                  {selectedReport.investigationNotes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-lg border border-white/10 bg-[#0B0B0B] p-3"
                    >
                      <p className="text-white">{n.text}</p>
                      <p className="mt-1 text-[10px] text-[#A3A3A3]">
                        {n.author} &bull; {n.timestamp}
                      </p>
                    </div>
                  ))}
                </div>
              )}

            {/* Admin Controls */}
            {can('canReviewFraudReport') ? (
              <div className="space-y-3 border-t border-white/10 pt-4">
                <div>
                  <label className="mb-1 block font-medium text-[#A3A3A3]">
                    Add Investigation Note
                  </label>
                  <textarea
                    rows={2}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Record evidence review observations..."
                    className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium text-[#A3A3A3]">
                    Final Finding Summary (optional until Finding stage)
                  </label>
                  <input
                    type="text"
                    value={findingSummary}
                    onChange={(e) => setFindingSummary(e.target.value)}
                    placeholder="e.g. Evidence substantiates domain impersonation."
                    className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleAdminAction('Under Review', 'Under Investigation')
                    }
                  >
                    <Activity className="h-3.5 w-3.5" />
                    Mark Under Review
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleAdminAction(
                        'Response Opportunity',
                        'Response Opportunity',
                      )
                    }
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Open Response Opportunity
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      handleAdminAction('Finding Substantiated', 'Finding')
                    }
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Finding Substantiated
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      handleAdminAction('Finding Not Substantiated', 'Finding')
                    }
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Not Substantiated
                  </Button>
                </div>
              </div>
            ) : (
              /* Reported Party / Company Response & Appeal */
              <div className="space-y-3 border-t border-white/10 pt-4">
                <label className="block font-medium text-[#A3A3A3]">
                  Submit Official Party Response or Appeal ({currentUser?.name})
                </label>
                <textarea
                  rows={2}
                  value={partyResponseText}
                  onChange={(e) => setPartyResponseText(e.target.value)}
                  placeholder="Provide official clarification or appeal reasoning..."
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePartyResponse(false)}
                  >
                    Submit Response
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handlePartyResponse(true)}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    File Appeal
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
