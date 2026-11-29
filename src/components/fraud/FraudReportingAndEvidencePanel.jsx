import { useState } from 'react'
import { FileText, Flag, FolderLock, Upload } from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import { formatFileSize } from '../../utils/offerDna/fileValidation'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { EmptyState } from '../ui/States'

const FRAUD_CATEGORIES = [
  'Suspected fake offer',
  'Company impersonation',
  'Duplicate document',
  'Unauthorised offer communication',
  'Suspicious recruitment payment request',
  'Other',
]

export default function FraudReportingAndEvidencePanel({ mode = 'report' }) {
  const { demoState, currentUser, can, submitFraudReport, updateFraudWorkflow } =
    useDemo()

  const [targetEntity, setTargetEntity] = useState('')
  const [domain, setDomain] = useState('')
  const [offerId, setOfferId] = useState(demoState.offers[0]?.id || '')
  const [category, setCategory] = useState(FRAUD_CATEGORIES[0])
  const [reason, setReason] = useState('')
  const [evidenceRef, setEvidenceRef] = useState('')
  const [evidenceFile, setEvidenceFile] = useState(null)

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setEvidenceFile({
      fileName: file.name,
      fileType: file.type || 'application/octet-stream',
      fileSize: formatFileSize(file.size),
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const res = submitFraudReport({
      targetEntity,
      domain,
      offerId,
      category,
      reason,
      evidenceRef,
      evidenceFile,
    })
    if (res.ok) {
      setTargetEntity('')
      setDomain('')
      setReason('')
      setEvidenceRef('')
      setEvidenceFile(null)
    }
  }

  const allEvidence = Array.isArray(demoState.evidenceLocker)
    ? demoState.evidenceLocker
    : []

  // Access-control: only Admin sees all evidence; other roles see only their own uploads
  const evidenceList =
    currentUser?.role === 'admin'
      ? allEvidence
      : allEvidence.filter((ev) => ev.uploadedBy === currentUser?.name)

  return (
    <div className="space-y-6">
      {/* PART A: Fraud Reporting Form */}
      {mode === 'report' && can('canSubmitFraudReport') && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Flag className="h-5 w-5 text-[#EF4444]" />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Report Suspicious Offer or Recruiter
                </h2>
                <p className="text-xs text-[#A3A3A3]">
                  Reports enter the Fair Risk Registry as &ldquo;Report
                  Received&rdquo; — no automatic public blacklist is created.
                </p>
              </div>
            </div>
            <Badge variant="demo">Demo Mode</Badge>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Reported Company or Recruiter *
                </label>
                <input
                  type="text"
                  required
                  value={targetEntity}
                  onChange={(e) => setTargetEntity(e.target.value)}
                  placeholder="e.g. GlobalTech Hiring Portal"
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Related Offer ID
                </label>
                <select
                  value={offerId}
                  onChange={(e) => setOfferId(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white focus:border-[#FACC15] focus:outline-none"
                >
                  <option value="N/A">Not linked to a listed offer</option>
                  {demoState.offers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.company}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Category of Concern *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white focus:border-[#FACC15] focus:outline-none"
                >
                  {FRAUD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Suspicious Domain / Email (optional)
                </label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g. careers-portal.xyz"
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Relevant Evidence References
                </label>
                <input
                  type="text"
                  value={evidenceRef}
                  onChange={(e) => setEvidenceRef(e.target.value)}
                  placeholder="e.g. Email headers, chat transcript, invoice ID"
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe what happened objectively..."
                className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#262626] bg-[#0B0B0B] p-3.5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#FACC15] hover:text-[#FFE45C]">
                <Upload className="h-4 w-4" />
                <span>
                  {evidenceFile
                    ? `Attached: ${evidenceFile.fileName} (${evidenceFile.fileSize})`
                    : 'Attach Supporting Document (PDF, Image, Text)'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <Button type="submit" variant="danger" size="sm">
                Submit Report
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* PART B: Evidence Locker */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FolderLock className="h-5 w-5 text-[#FACC15]" />
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Evidence Locker
              </h3>
              <p className="text-xs text-[#A3A3A3]">
                Access-controlled demo attachments linked to investigation
                reports.
              </p>
            </div>
          </div>
          <Badge variant="demo">{evidenceList.length} Files</Badge>
        </div>

        {evidenceList.length === 0 ? (
          <div className="mt-5">
            <EmptyState title="No evidence attachments yet" />
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {evidenceList.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">
                        {ev.fileName}
                      </span>
                      <Badge
                        variant={
                          ev.reviewStatus === 'Reviewed'
                            ? 'verified'
                            : ev.reviewStatus === 'Additional Evidence Requested'
                              ? 'flagged'
                              : 'pending'
                        }
                      >
                        {ev.reviewStatus}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#A3A3A3]">
                      Type: {ev.fileType} &bull; Report:{' '}
                      <span className="font-mono text-[#FACC15]">
                        {ev.relatedReportId}
                      </span>{' '}
                      &bull; Uploaded {ev.uploadTimestamp}
                    </p>
                  </div>
                </div>

                {can('canReviewFraudReport') && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateFraudWorkflow(ev.relatedReportId, {
                          evidenceId: ev.id,
                          evidenceReviewStatus: 'Reviewed',
                          nextStatus: 'Evidence Reviewed',
                          workflowStage: 'Evidence Reviewed',
                        })
                      }
                    >
                      Mark Reviewed
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
