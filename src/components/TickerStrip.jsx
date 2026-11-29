import { ShieldCheck } from 'lucide-react'

const TICKER_ITEMS = [
  'Check Offer Letters',
  'Verify Company Emails',
  'Spot Fake Jobs',
  'Safe Profile Sharing',
  'Salary Range Guide',
  'Report Scams Easily',
]

export default function TickerStrip() {
  return (
    <div className="overflow-hidden border-y border-[#0B0B0B]/15 bg-[#FACC15] py-3.5 text-[#0B0B0B]">
      <div className="animate-marquee items-center">
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex shrink-0 items-center gap-6 px-6 text-sm font-bold tracking-wide"
          >
            <span>{item}</span>
            <ShieldCheck className="h-4 w-4 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  )
}
