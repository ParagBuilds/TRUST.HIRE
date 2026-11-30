import { useState } from 'react'
import { LogOut, RotateCcw, ShieldAlert } from 'lucide-react'
import { DEMO_PROFILES } from '../../demo/demoSeed'
import { useDemo } from '../../demo/DemoContext'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

export default function DemoToolbar({ onExitDemo }) {
  const { currentUser, backendConnected, switchDemoRole, resetDemo } = useDemo()
  const [confirmResetOpen, setConfirmResetOpen] = useState(false)

  if (!currentUser) return null

  return (
    <>
      <div className="border-b border-[#FACC15]/30 bg-[#171717] px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FACC15]/40 bg-[#FACC15]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-[#FACC15] uppercase">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#FACC15]" />
              DEMO MODE ACTIVE
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                backendConnected
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
                  : 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]'
              }`}
            >
              {backendConnected ? 'Node API Connected' : 'Local Storage Mode'}
            </span>
            <span className="text-xs text-[#A3A3A3]">
              Signed in as{' '}
              <strong className="text-white">{currentUser.name}</strong> (
              {currentUser.roleLabel})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="toolbar-role-switcher" className="sr-only">
              Switch Demo Profile
            </label>
            <select
              id="toolbar-role-switcher"
              value={currentUser.role}
              onChange={(e) => switchDemoRole(e.target.value)}
              className="rounded-lg border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#FACC15] focus:outline-none"
            >
              {Object.values(DEMO_PROFILES).map((profile) => (
                <option key={profile.role} value={profile.role}>
                  {profile.name} — {profile.roleLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-1.5 text-xs font-semibold text-[#A3A3A3] transition-colors hover:border-[#EF4444]/50 hover:text-[#EF4444]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo</span>
            </button>

            {onExitDemo && (
              <button
                type="button"
                onClick={onExitDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FACC15]/40 bg-[#FACC15]/10 px-3 py-1.5 text-xs font-semibold text-[#FACC15] transition-colors hover:bg-[#FACC15] hover:text-[#0B0B0B]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Exit Demo Mode</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset Demo Data?"
        subtitle="This will clear your local demo changes and restore the original seed records."
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3.5 text-xs text-[#FFE45C]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <span>
              All newly created offers, confirmations, consent changes, fraud
              reports, and audit logs will be reset to the initial hackathon
              seed state.
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmResetOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                resetDemo()
                setConfirmResetOpen(false)
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Confirm Reset
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
