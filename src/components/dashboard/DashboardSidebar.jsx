import {
  Activity,
  BadgeCheck,
  BarChart3,
  Building2,
  ClipboardCheck,
  Dna,
  FileSearch,
  FileText,
  Flag,
  History,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import TrustHireLogo from '../TrustHireLogo'
import { ROLE_NAV_ITEMS } from '../../data/demoData'
import { DEMO_PROFILES } from '../../demo/demoSeed'
import { useDemo } from '../../demo/DemoContext'

const ITEM_ICONS = {
  Overview: LayoutDashboard,
  'My Offers': FileText,
  'Offer DNA': Dna,
  Verification: ShieldCheck,
  'Trust Passport': BadgeCheck,
  'Consent Center': Lock,
  'Salary Mirror': BarChart3,
  'Report Fraud': Flag,
  'Candidate Verification': Users,
  'Shared Reports': ClipboardCheck,
  'Offer Checks': FileSearch,
  'Fraud Alerts': ShieldAlert,
  'Issued Offers': FileText,
  'Verification Requests': ClipboardCheck,
  'Company Profile': Building2,
  'Audit History': History,
  'Fraud Reports': Flag,
  'Evidence Review': FileSearch,
  'Risk Registry': ShieldAlert,
  Appeals: Scale,
  'Audit Logs': Activity,
}

export default function DashboardSidebar({
  role,
  activeTab,
  onSelectTab,
  onSwitchRole,
  onBackHome,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}) {
  const { demoState, currentUser } = useDemo()
  const navItems = ROLE_NAV_ITEMS[role] || ROLE_NAV_ITEMS.candidate

  const pendingReqCount = demoState.verificationRequests.filter((r) => {
    if (r.status !== 'Pending' && r.status !== 'Clarification Requested') return false
    if (role === 'company' && currentUser?.companyId) {
      return r.companyId === currentUser.companyId
    }
    return true
  }).length

  const openFraudCount = demoState.fraudReports.filter(
    (f) => f.status === 'Under Review',
  ).length

  const getBadgeCount = (item) => {
    if (item === 'Verification Requests' || item === 'Verification') {
      return pendingReqCount
    }
    if (item === 'Fraud Reports' || item === 'Fraud Alerts') {
      return openFraudCount
    }
    return 0
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-[#262626] bg-[#171717] p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-4">
          <button
            type="button"
            onClick={onBackHome}
            className="text-left focus:outline-none"
          >
            <TrustHireLogo size="sm" showWordmark />
          </button>
          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Role Switcher in Sidebar */}
        <div className="mb-5 rounded-xl border border-[#262626] bg-[#0B0B0B] p-2.5">
          <label
            htmlFor="demo-role-select"
            className="mb-1 block text-[10px] font-semibold tracking-wider text-[#FACC15] uppercase"
          >
            Demo Profile Switcher
          </label>
          <select
            id="demo-role-select"
            value={role}
            onChange={(e) => onSwitchRole(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#171717] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#FACC15] focus:outline-none"
          >
            {Object.values(DEMO_PROFILES).map((profile) => (
              <option key={profile.role} value={profile.role}>
                {profile.name} ({profile.roleLabel})
              </option>
            ))}
          </select>
        </div>

        <nav className="space-y-1" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = ITEM_ICONS[item] || LayoutDashboard
            const isActive = activeTab === item
            const badgeCount = getBadgeCount(item)
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  onSelectTab(item)
                  onCloseMobile?.()
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#FACC15] text-[#0B0B0B]'
                    : 'text-[#A3A3A3] hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item}</span>
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-[#0B0B0B] text-[#FACC15]'
                        : 'bg-[#FACC15]/20 text-[#FACC15]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={onBackHome}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-[#A3A3A3] transition-colors hover:bg-white/5 hover:text-white"
        >
          <Home className="h-4 w-4" />
          <span>Landing Page</span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2.5 text-xs font-semibold text-[#EF4444] transition-colors hover:bg-[#EF4444] hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Exit Demo Mode</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {sidebarContent}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
