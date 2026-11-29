import { useState } from 'react'
import { CheckCircle2, History, Lock, Plus, ShieldOff } from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import { isConsentCurrentlyActive } from '../../utils/security'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { EmptyState } from '../ui/States'

const SCOPE_OPTIONS = [
  { id: 'offerAuthenticity', label: 'Offer authenticity' },
  { id: 'companyConfirmation', label: 'Company confirmation' },
  { id: 'jobRole', label: 'Job role' },
  { id: 'compensationDetails', label: 'Compensation details' },
  { id: 'joiningDate', label: 'Joining date' },
]

const HR_RECIPIENTS = [
  'Sarah Wilson — Horizon Talent Group (Demo)',
  'Apex Cloud Talent Team (Demo)',
  'NovaTech Solutions Compliance (Demo)',
]

export default function ConsentControlPanel({ hrSharedOnly = false }) {
  const { demoState, can, grantConsent, toggleConsent } = useDemo()

  const [selectedOfferId, setSelectedOfferId] = useState(
    demoState.offers[0]?.id || '',
  )
  const [recipientName, setRecipientName] = useState(HR_RECIPIENTS[0])
  const [expiresAt, setExpiresAt] = useState('2026-12-15')
  const [selectedScopes, setSelectedScopes] = useState([
    'offerAuthenticity',
    'companyConfirmation',
    'jobRole',
  ])

  const toggleScopeCheckbox = (scopeId) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId)
        ? prev.filter((s) => s !== scopeId)
        : [...prev, scopeId],
    )
  }

  const handleGrantSubmit = (e) => {
    e.preventDefault()
    grantConsent({
      offerId: selectedOfferId,
      recipientName,
      expiresAt,
      allowedScopes: selectedScopes,
    })
  }

  const records = hrSharedOnly
    ? demoState.consentRecords.filter((c) => isConsentCurrentlyActive(c))
    : demoState.consentRecords

  const accessHistory = Array.isArray(demoState.accessHistory)
    ? demoState.accessHistory
    : []

  return (
    <div className="space-y-6">
      {/* Candidate Grant Permission Form */}
      {!hrSharedOnly && can('canManageConsent') && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-[#FACC15]" />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Grant Granular Consent
                </h2>
                <p className="text-xs text-[#A3A3A3]">
                  Choose exactly which fields an authorized HR recipient can
                  view. Revoking removes access immediately.
                </p>
              </div>
            </div>
            <Badge variant="verified">Zero-Trust Control</Badge>
          </div>

          <form onSubmit={handleGrantSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Offer Record
                </label>
                <select
                  value={selectedOfferId}
                  onChange={(e) => setSelectedOfferId(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white focus:border-[#FACC15] focus:outline-none"
                >
                  {demoState.offers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.company}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Authorized HR Recipient
                </label>
                <select
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white focus:border-[#FACC15] focus:outline-none"
                >
                  {HR_RECIPIENTS.map((rec) => (
                    <option key={rec} value={rec}>
                      {rec}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A3A3A3]">
                  Access Expiration
                </label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white focus:border-[#FACC15] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-[#A3A3A3]">
                Information Categories to Share
              </p>
              <div className="flex flex-wrap gap-2.5">
                {SCOPE_OPTIONS.map((scope) => {
                  const checked = selectedScopes.includes(scope.id)
                  return (
                    <label
                      key={scope.id}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                        checked
                          ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]'
                          : 'border-[#262626] bg-[#0B0B0B] text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleScopeCheckbox(scope.id)}
                        className="accent-[#FACC15]"
                      />
                      <span>{scope.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            <Button type="submit" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Grant Permission
            </Button>
          </form>
        </Card>
      )}

      {/* Active & Revoked Permissions */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              {hrSharedOnly ? 'Permitted Shared Reports' : 'Consent Permissions'}
            </h3>
            <p className="text-xs text-[#A3A3A3]">
              {hrSharedOnly
                ? 'Only offers with Active Candidate Consent appear here.'
                : 'Revoking a permission immediately blocks HR access.'}
            </p>
          </div>
          <Badge variant="demo">{records.length} Records</Badge>
        </div>

        {records.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              title="No active permissions"
              description="No consent records are currently active."
            />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {records.map((rec) => {
              const scopes = Array.isArray(rec.allowedScopes)
                ? rec.allowedScopes
                : []
              return (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#FACC15]">
                        {rec.offerId}
                      </span>
                      <Badge
                        variant={rec.status === 'Active' ? 'verified' : 'flagged'}
                      >
                        {rec.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {rec.recipientName}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {scopes.map((s) => (
                        <span
                          key={s}
                          className="rounded-md border border-white/10 bg-[#171717] px-2 py-0.5 text-[10px] text-[#A3A3A3]"
                        >
                          {SCOPE_OPTIONS.find((opt) => opt.id === s)?.label || s}
                        </span>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#A3A3A3]">
                      Expires: {rec.expiresAt}
                    </p>
                  </div>

                  {can('canManageConsent') && (
                    <Button
                      variant={rec.status === 'Active' ? 'danger' : 'outline'}
                      size="sm"
                      onClick={() => toggleConsent(rec.id)}
                    >
                      {rec.status === 'Active' ? (
                        <>
                          <ShieldOff className="h-3.5 w-3.5" />
                          Revoke
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Re-Grant
                        </>
                      )}
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Access History */}
      <Card>
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#FACC15]" />
          <h3 className="font-display text-base font-bold text-white">
            Consent Access History
          </h3>
        </div>
        <div className="mt-4 space-y-2">
          {accessHistory.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[#262626] bg-[#0B0B0B] px-4 py-3 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <span className="font-semibold text-white">{item.actor}</span>{' '}
                <span className="text-[#A3A3A3]">
                  requested {item.fieldRequested} on {item.offerId}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Badge
                  variant={item.outcome === 'Permitted' ? 'verified' : 'flagged'}
                >
                  {item.outcome}
                </Badge>
                <span className="font-mono text-[11px] text-[#A3A3A3]">
                  {item.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
