import { useState } from 'react'
import {
  Award,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Copy,
  History,
  Lock,
  Share2,
} from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

const SAMPLE_CREDENTIALS = [
  {
    id: 'CRED-1',
    title: 'B.S. in Computer Science (Demo)',
    issuer: 'Pacific Institute of Technology',
    year: '2021',
    status: 'Verified (Demo)',
  },
  {
    id: 'CRED-2',
    title: 'Certified Cloud Security Practitioner (Demo)',
    issuer: 'CloudSec Alliance',
    year: '2024',
    status: 'Verified (Demo)',
  },
]

export default function TrustPassportPanel() {
  const { demoState, currentUser, notify } = useDemo()
  const [shareOpen, setShareOpen] = useState(false)

  const verifiedOffers = demoState.offers.filter(
    (o) => o.status === 'Verified',
  )
  const verificationHistory = demoState.verificationRequests

  const shareSummaryText = [
    `TRUSTHIRE VERIFIED PASSPORT (DEMO)`,
    `Candidate: ${currentUser?.name || 'Alex Morgan'}`,
    `Identity Status: Verified (Demo Profile)`,
    `Issuer-Confirmed Offers: ${verifiedOffers.length}`,
    ...verifiedOffers.map(
      (o) => `- ${o.id}: ${o.company} (${o.role}) — Confirmed`,
    ),
    `Note: Exact compensation is intentionally omitted for candidate privacy.`,
  ].join('\n')

  const handleCopySummary = async () => {
    if (!navigator.clipboard) return
    await navigator.clipboard.writeText(shareSummaryText)
    notify('success', 'Shareable Trust Passport summary copied (compensation omitted).')
  }

  return (
    <div className="space-y-6">
      {/* Candidate Profile Header */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FACC15] font-display text-lg font-extrabold text-[#0B0B0B]">
              {currentUser?.avatarInitials || 'AM'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-white">
                  {currentUser?.name || 'Alex Morgan'}
                </h2>
                <Badge variant="verified">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Identity Verified (Demo)
                </Badge>
                <Badge variant="demo">Demo Profile</Badge>
              </div>
              <p className="mt-1 text-xs text-[#A3A3A3]">
                {currentUser?.title || 'Senior Product Engineer'} &bull;
                Portable Trust Passport ID: TH-PASS-2026-AM
              </p>
            </div>
          </div>

          <Button size="sm" onClick={() => setShareOpen(true)}>
            <Share2 className="h-4 w-4" />
            Share Verification Summary
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#22C55E]/25 bg-[#22C55E]/10 px-3.5 py-2 text-xs text-[#22C55E]">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Privacy Guard: Exact compensation is never included in your public
            Trust Passport summary.
          </span>
        </div>
      </Card>

      {/* Issuer-Confirmed Offers & Credentials */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#FACC15]" />
              <h3 className="font-display text-base font-bold text-white">
                Issuer-Confirmed Offers
              </h3>
            </div>
            <Badge variant="verified">{verifiedOffers.length} Confirmed</Badge>
          </div>

          <div className="mt-4 space-y-3">
            {verifiedOffers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#FACC15]">
                      {offer.id}
                    </span>
                    <Badge variant="verified">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {offer.company} &mdash; {offer.role}
                  </p>
                  <p className="text-xs text-[#A3A3A3]">
                    Domain: {offer.domain} &bull; Issued {offer.date}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#A3A3A3]">
                  Compensation Private
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#FACC15]" />
            <h3 className="font-display text-base font-bold text-white">
              Professional Credentials
            </h3>
          </div>
          <div className="mt-4 space-y-3">
            {SAMPLE_CREDENTIALS.map((cred) => (
              <div
                key={cred.id}
                className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-white">{cred.title}</p>
                  <Badge variant="verified">{cred.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  {cred.issuer} &bull; {cred.year}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Verification History */}
      <Card>
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#FACC15]" />
          <h3 className="font-display text-base font-bold text-white">
            Verification History
          </h3>
        </div>
        <div className="mt-4 space-y-2.5">
          {verificationHistory.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[#262626] bg-[#0B0B0B] px-4 py-3 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <span className="font-mono font-bold text-[#FACC15]">
                  {item.offerId}
                </span>{' '}
                <span className="font-semibold text-white">
                  {item.company}
                </span>{' '}
                <span className="text-[#A3A3A3]">&bull; {item.status}</span>
              </div>
              <span className="font-mono text-[11px] text-[#A3A3A3]">
                {item.updatedAt || item.createdAt}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Shareable Summary Modal */}
      <Modal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Shareable Trust Passport Summary"
        subtitle="Compensation details are automatically excluded."
      >
        <pre className="overflow-x-auto rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-white">
          {shareSummaryText}
        </pre>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShareOpen(false)}>
            Close
          </Button>
          <Button size="sm" onClick={handleCopySummary}>
            <Copy className="h-3.5 w-3.5" />
            Copy Summary
          </Button>
        </div>
      </Modal>
    </div>
  )
}
