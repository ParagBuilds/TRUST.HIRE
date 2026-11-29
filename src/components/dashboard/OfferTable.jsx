import { CheckCircle2, Eye, Search } from 'lucide-react'
import Badge from '../ui/Badge'
import Card from '../ui/Card'
import { EmptyState } from '../ui/States'

const STATUS_BADGE = {
  Verified: 'verified',
  Pending: 'pending',
  Flagged: 'flagged',
}

export default function OfferTable({
  offers,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onInspectOffer,
  onConfirmOffer,
  canConfirm,
  onResetFilters,
}) {
  return (
    <Card>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-base font-bold text-white">
            Offer Records
          </h3>
          <p className="text-xs text-[#A3A3A3]">
            Shared demo state — changes persist across role switches &amp; refresh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[#A3A3A3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search company, role, ID..."
              className="w-48 rounded-xl border border-[#262626] bg-[#0B0B0B] py-1.5 pr-3 pl-8 text-xs text-white placeholder-[#A3A3A3]/60 focus:border-[#FACC15] focus:outline-none sm:w-56"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            aria-label="Filter by verification status"
            className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 text-xs font-medium text-white focus:border-[#FACC15] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending</option>
            <option value="Flagged">Flagged</option>
          </select>
        </div>
      </div>

      {offers.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No matching offer records"
            description="No demo offers matched your search or status filter."
            actionLabel="Reset Filters"
            onAction={onResetFilters}
          />
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#A3A3A3]">
                <th className="pb-3 font-semibold">Offer ID</th>
                <th className="pb-3 font-semibold">Company &amp; Domain</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Trust Score</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {offers.map((offer) => (
                <tr
                  key={offer.id}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <td className="py-3.5 font-mono font-semibold text-[#FACC15]">
                    {offer.id}
                  </td>
                  <td className="py-3.5">
                    <p className="font-semibold text-white">{offer.company}</p>
                    <p className="text-[11px] text-[#A3A3A3]">{offer.domain}</p>
                  </td>
                  <td className="py-3.5 text-[#A3A3A3]">{offer.role}</td>
                  <td className="py-3.5 font-semibold text-white">
                    {offer.trustScore}/100
                  </td>
                  <td className="py-3.5">
                    <Badge variant={STATUS_BADGE[offer.status] || 'neutral'}>
                      {offer.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {canConfirm && offer.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => onConfirmOffer?.(offer.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#22C55E]/15 px-2.5 py-1.5 text-xs font-semibold text-[#22C55E] transition-colors hover:bg-[#22C55E]/25"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Confirm</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspectOffer(offer)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FACC15] hover:text-[#FACC15]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
