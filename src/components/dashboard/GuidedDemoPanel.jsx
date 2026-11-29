import { useState } from 'react'
import { ChevronDown, ChevronUp, Compass, Play } from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import Card from '../ui/Card'
import Badge from '../ui/Badge'

const DEMO_STEPS = [
  {
    step: 1,
    title: 'Upload an offer letter',
    role: 'candidate',
    tab: 'Offer DNA',
    hint: 'As Alex Morgan • Upload a PDF or test sample fields',
  },
  {
    step: 2,
    title: 'Check file ID & details',
    role: 'candidate',
    tab: 'Offer DNA',
    hint: 'See file ID, duplicate check & missing info',
  },
  {
    step: 3,
    title: 'Company confirms the offer',
    role: 'company',
    tab: 'Verification Requests',
    hint: 'As NovaTech Solutions • Approve a pending request',
  },
  {
    step: 4,
    title: 'Share report with HR',
    role: 'candidate',
    tab: 'Consent Center',
    hint: 'Pick what HR can see, then switch to Sarah Wilson (HR)',
  },
  {
    step: 5,
    title: 'Turn off sharing anytime',
    role: 'candidate',
    tab: 'Consent Center',
    hint: 'Remove access and see HR access stop right away',
  },
  {
    step: 6,
    title: 'Admin checks a scam report',
    role: 'admin',
    tab: 'Fraud Reports',
    hint: 'As TrustHire Admin • Review files & save a result',
  },
]

export default function GuidedDemoPanel({ onNavigateStep }) {
  const { switchDemoRole } = useDemo()
  const [collapsed, setCollapsed] = useState(false)

  const handleJump = (item) => {
    switchDemoRole(item.role)
    onNavigateStep?.(item.tab)
  }

  return (
    <Card padding="p-4 sm:p-5" className="border-[#FACC15]/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FACC15]/15 text-[#FACC15]">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm font-bold text-white">
                Easy Step-by-Step Demo Guide
              </h2>
              <Badge variant="demo">6 Steps</Badge>
            </div>
            <p className="text-[11px] text-[#A3A3A3]">
              Click any step below to jump straight to that screen.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-[#A3A3A3] hover:text-white"
        >
          {collapsed ? (
            <>
              <span>Show Guide</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              <span>Hide Guide</span>
              <ChevronUp className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {DEMO_STEPS.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => handleJump(item)}
              className="group flex items-start justify-between gap-2 rounded-xl border border-[#262626] bg-[#0B0B0B] p-3 text-left transition-all hover:border-[#FACC15]/60 hover:bg-[#FACC15]/5"
            >
              <div>
                <p className="text-xs font-bold text-white group-hover:text-[#FACC15]">
                  {item.step}. {item.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[#A3A3A3]">
                  {item.hint}
                </p>
              </div>
              <Play className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-current text-[#FACC15]" />
            </button>
          ))}
        </div>
      )}
    </Card>
  )
}
