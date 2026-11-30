import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Menu,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { ROLE_NAV_ITEMS } from '../data/demoData'
import { useDemo } from '../demo/DemoContext'
import { isConsentCurrentlyActive } from '../utils/security'
import DemoToolbar from '../components/dashboard/DemoToolbar'
import GuidedDemoPanel from '../components/dashboard/GuidedDemoPanel'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import DashboardCharts from '../components/dashboard/DashboardCharts'
import OfferTable from '../components/dashboard/OfferTable'
import DashboardSubpage from '../components/dashboard/DashboardSubpage'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'

export default function DashboardPage({ onBackHome, onSignOut }) {
  const {
    demoState,
    currentUser,
    switchDemoRole,
    createOffer,
    confirmOffer,
    requestVerification,
    can,
  } = useDemo()

  const role = currentUser?.role || 'candidate'
  const [activeTab, setActiveTab] = useState('Overview')
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [inspectedOffer, setInspectedOffer] = useState(null)
  const [createOfferOpen, setCreateOfferOpen] = useState(false)

  const [newCompany, setNewCompany] = useState(
    role === 'company' ? 'NovaTech Solutions' : '',
  )
  const [newRoleTitle, setNewRoleTitle] = useState('')
  const [newDomain, setNewDomain] = useState(
    role === 'company' ? 'novatech-demo.example' : '',
  )
  const [newComp, setNewComp] = useState('$145,000 / yr')

  const handleRoleSwitch = (nextRole) => {
    switchDemoRole(nextRole)
    const allowed = ROLE_NAV_ITEMS[nextRole] || ['Overview']
    if (!allowed.includes(activeTab)) {
      setActiveTab('Overview')
    }
    if (nextRole === 'company') {
      setNewCompany('NovaTech Solutions')
      setNewDomain('novatech-demo.example')
    }
  }

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return demoState.offers.filter((offer) => {
      const matchesStatus =
        statusFilter === 'All' || offer.status === statusFilter
      const matchesQuery =
        !q ||
        offer.id.toLowerCase().includes(q) ||
        offer.company.toLowerCase().includes(q) ||
        offer.role.toLowerCase().includes(q) ||
        offer.domain.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [demoState.offers, searchQuery, statusFilter])

  const dynamicStats = useMemo(() => {
    const total = demoState.offers.length
    const verified = demoState.offers.filter((o) => o.status === 'Verified').length
    const pending = demoState.offers.filter((o) => o.status === 'Pending').length
    const flagged = demoState.offers.filter((o) => o.status === 'Flagged').length
    const activeConsents = demoState.consentRecords.filter(
      (c) => c.status === 'Active',
    ).length

    if (role === 'candidate') {
      return [
        { label: 'My Offers', value: String(total), delta: 'Synced Demo State', color: 'text-[#FACC15]' },
        { label: 'Verified Offers', value: String(verified), delta: 'Confirmed by employer', color: 'text-[#22C55E]' },
        { label: 'Pending Checks', value: String(pending), delta: 'Awaiting confirmation', color: 'text-[#F59E0B]' },
        { label: 'Active Consents', value: String(activeConsents), delta: 'Manage in Consent Center', color: 'text-white' },
      ]
    }
    if (role === 'hr') {
      return [
        { label: 'Offer Checks', value: String(total), delta: 'Shared Demo Pool', color: 'text-[#FACC15]' },
        { label: 'Shared Reports', value: String(activeConsents), delta: 'Consent-backed', color: 'text-[#22C55E]' },
        { label: 'Verification Queue', value: String(demoState.verificationRequests.filter((r) => r.status === 'Pending').length), delta: 'Pending company sign-off', color: 'text-[#F59E0B]' },
        { label: 'Fraud Alerts', value: String(demoState.fraudReports.length), delta: 'Active threat radar', color: 'text-[#EF4444]' },
      ]
    }
    if (role === 'company') {
      return [
        { label: 'Total Offers', value: String(total), delta: 'NovaTech & Network', color: 'text-[#FACC15]' },
        { label: 'Confirmed Offers', value: String(verified), delta: 'Verified on ledger', color: 'text-[#22C55E]' },
        { label: 'Pending Confirmations', value: String(pending), delta: 'Actionable by Company', color: 'text-[#F59E0B]' },
        { label: 'Audit Entries', value: String(demoState.auditLogs.length), delta: 'Recorded actions', color: 'text-white' },
      ]
    }
    return [
      { label: 'Fraud Reports', value: String(demoState.fraudReports.length), delta: `${demoState.fraudReports.filter((r) => r.status === 'Under Review').length} under review`, color: 'text-[#EF4444]' },
      { label: 'Flagged Offers', value: String(flagged), delta: 'High-risk anomalies', color: 'text-[#F59E0B]' },
      { label: 'Registry Entities', value: String(demoState.companies.length), delta: 'Tracked domains', color: 'text-[#22C55E]' },
      { label: 'Audit Logs', value: String(demoState.auditLogs.length), delta: 'Immutable trail', color: 'text-[#FACC15]' },
    ]
  }, [demoState, role])

  const handleCreateOfferSubmit = async (e) => {
    e.preventDefault()
    const res = await createOffer({
      company: newCompany,
      roleTitle: newRoleTitle,
      domain: newDomain,
      compensation: newComp,
    })
    if (res?.ok) {
      setNewRoleTitle('')
      setCreateOfferOpen(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-[#0B0B0B] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#FACC15] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#0B0B0B]"
      >
        Skip to main content
      </a>
      <DashboardSidebar
        role={role}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSwitchRole={handleRoleSwitch}
        onBackHome={onBackHome}
        onSignOut={onSignOut}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DemoToolbar onExitDemo={onSignOut} />

        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#262626] bg-[#0B0B0B]/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="rounded-lg border border-white/10 p-2 text-[#A3A3A3] hover:text-white lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-white">
                {activeTab}
              </h1>
              <p className="text-xs text-[#A3A3A3]">
                {currentUser?.name} &bull; {currentUser?.roleLabel}
              </p>
            </div>
          </div>

          {can('canCreateOffer') && (
            <Button size="sm" onClick={() => setCreateOfferOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>
                {role === 'company' ? 'Issue New Offer' : 'Submit Offer'}
              </span>
            </Button>
          )}
        </header>

        <main id="main-content" className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {activeTab === 'Overview' ? (
            <>
              <GuidedDemoPanel onNavigateStep={(tab) => setActiveTab(tab)} />

              {/* Live Dynamic Statistics */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {dynamicStats.map((stat) => (
                  <Card key={stat.label} hover padding="p-5">
                    <p className="text-xs font-medium text-[#A3A3A3]">
                      {stat.label}
                    </p>
                    <p
                      className={`mt-2 font-display text-2xl font-extrabold ${stat.color}`}
                    >
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A3A3A3]">
                      {stat.delta}
                    </p>
                  </Card>
                ))}
              </div>

              <DashboardCharts />

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="xl:col-span-8">
                  <OfferTable
                    offers={filteredOffers}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    statusFilter={statusFilter}
                    onStatusFilterChange={setStatusFilter}
                    onInspectOffer={setInspectedOffer}
                    onConfirmOffer={confirmOffer}
                    canConfirm={can('canConfirmOffer')}
                    onResetFilters={() => {
                      setSearchQuery('')
                      setStatusFilter('All')
                    }}
                  />
                </div>

                {/* Live Audit Trail Feed */}
                <Card className="xl:col-span-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-white">
                      Live Audit Trail
                    </h3>
                    <Badge variant="demo">Persistent</Badge>
                  </div>
                  <div className="mt-5 space-y-3">
                    {demoState.auditLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-3.5"
                      >
                        {log.action.includes('Confirmed') ||
                        log.action.includes('Granted') ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                        ) : log.action.includes('Fraud') ||
                          log.action.includes('Flagged') ? (
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                        ) : (
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white">
                            <span className="text-[#FACC15]">{log.actor}</span>{' '}
                            {log.action.toLowerCase()} &bull; {log.target}
                          </p>
                          <p className="mt-1 font-mono text-[10px] text-[#A3A3A3]">
                            {log.timestamp}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </>
          ) : (
            <DashboardSubpage
              activeTab={activeTab}
              offers={filteredOffers}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              onInspectOffer={setInspectedOffer}
              onResetFilters={() => {
                setSearchQuery('')
                setStatusFilter('All')
              }}
              onOpenCreateOffer={() => setCreateOfferOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Inspect Offer Modal */}
      <Modal
        isOpen={Boolean(inspectedOffer)}
        onClose={() => setInspectedOffer(null)}
        title={inspectedOffer ? `Offer DNA: ${inspectedOffer.id}` : ''}
        subtitle={inspectedOffer ? inspectedOffer.company : ''}
      >
        {inspectedOffer && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 text-xs">
              <div>
                <p className="text-[#A3A3A3]">Role</p>
                <p className="mt-0.5 font-semibold text-white">
                  {inspectedOffer.role}
                </p>
              </div>
              <div>
                <p className="text-[#A3A3A3]">Compensation</p>
                <p className="mt-0.5 font-semibold text-white">
                  {role !== 'hr' ||
                  demoState.consentRecords.some(
                    (c) =>
                      isConsentCurrentlyActive(c) &&
                      c.offerId === inspectedOffer.id &&
                      c.recipientRole === 'hr' &&
                      Array.isArray(c.allowedScopes) &&
                      c.allowedScopes.includes('compensationDetails'),
                  )
                    ? inspectedOffer.compensation
                    : 'Restricted by Candidate Consent'}
                </p>
              </div>
              <div>
                <p className="text-[#A3A3A3]">Sender Domain</p>
                <p className="mt-0.5 font-mono text-white">
                  {inspectedOffer.domain}
                </p>
              </div>
              <div>
                <p className="text-[#A3A3A3]">Offer DNA Hash</p>
                <p className="mt-0.5 font-mono text-[#FACC15]">
                  {inspectedOffer.offerDnaHash}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 text-xs">
              <p className="font-semibold text-white">Verification Notes</p>
              <p className="mt-1 leading-relaxed text-[#A3A3A3]">
                {inspectedOffer.notes}
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              {can('canRequestVerification') &&
                inspectedOffer.status === 'Pending' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      requestVerification(inspectedOffer.id)
                      setInspectedOffer(null)
                    }}
                  >
                    Request Verification
                  </Button>
                )}
              {can('canConfirmOffer') && inspectedOffer.status === 'Pending' && (
                <Button
                  size="sm"
                  onClick={() => {
                    confirmOffer(inspectedOffer.id)
                    setInspectedOffer(null)
                  }}
                >
                  Confirm Offer
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setInspectedOffer(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Issue Offer Modal */}
      <Modal
        isOpen={createOfferOpen}
        onClose={() => setCreateOfferOpen(false)}
        title={role === 'company' ? 'Issue New Offer' : 'Submit Offer for Check'}
        subtitle="Persists in localStorage and updates all role dashboards immediately."
      >
        <form onSubmit={handleCreateOfferSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="offer-company-input"
              className="mb-1.5 block text-xs font-medium text-[#A3A3A3]"
            >
              Company Name
            </label>
            <input
              id="offer-company-input"
              type="text"
              required
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="e.g. NovaTech Solutions"
              className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="offer-role-input"
              className="mb-1.5 block text-xs font-medium text-[#A3A3A3]"
            >
              Job Title / Role
            </label>
            <input
              id="offer-role-input"
              type="text"
              required
              value={newRoleTitle}
              onChange={(e) => setNewRoleTitle(e.target.value)}
              placeholder="e.g. Cloud Security Architect"
              className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="offer-domain-input"
                className="mb-1.5 block text-xs font-medium text-[#A3A3A3]"
              >
                Employer Domain
              </label>
              <input
                id="offer-domain-input"
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="novatech-demo.example"
                className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="offer-comp-input"
                className="mb-1.5 block text-xs font-medium text-[#A3A3A3]"
              >
                Compensation
              </label>
              <input
                id="offer-comp-input"
                type="text"
                value={newComp}
                onChange={(e) => setNewComp(e.target.value)}
                placeholder="$145,000 / yr"
                className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCreateOfferOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              <ShieldCheck className="h-4 w-4" />
              {role === 'company' ? 'Issue Offer' : 'Submit for Verification'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
