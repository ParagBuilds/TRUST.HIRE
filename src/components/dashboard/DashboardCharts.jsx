import { DEMO_CHART_SERIES } from '../../data/demoData'
import Card from '../ui/Card'
import Badge from '../ui/Badge'

export default function DashboardCharts() {
  const maxTotal = Math.max(
    ...DEMO_CHART_SERIES.map((d) => d.verified + d.flagged),
    1,
  )

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Weekly Verification Bar Chart */}
      <Card className="lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Weekly Verification Activity
            </h3>
            <p className="text-xs text-[#A3A3A3]">
              Verified vs. flagged offers over the last 7 days
            </p>
          </div>
          <Badge variant="demo">Sample Demo Data</Badge>
        </div>

        <div className="mt-6 flex h-48 items-end justify-between gap-3 border-b border-white/10 pb-2">
          {DEMO_CHART_SERIES.map((day) => {
            const verifiedHeight = Math.round((day.verified / maxTotal) * 100)
            const flaggedHeight = Math.max(
              Math.round((day.flagged / maxTotal) * 100),
              day.flagged > 0 ? 6 : 0,
            )

            return (
              <div
                key={day.label}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <div className="flex h-36 w-full max-w-[36px] flex-col justify-end gap-1">
                  {day.flagged > 0 && (
                    <div
                      title={`${day.flagged} Flagged`}
                      className="w-full rounded-t-md bg-[#EF4444]"
                      style={{ height: `${flaggedHeight}%` }}
                    />
                  )}
                  <div
                    title={`${day.verified} Verified`}
                    className="w-full rounded-t-md bg-[#FACC15] transition-all hover:bg-[#FFE45C]"
                    style={{ height: `${verifiedHeight}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#A3A3A3]">
                  {day.label}
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-4 flex items-center gap-5 text-xs text-[#A3A3A3]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#FACC15]" />
            Verified Checks
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#EF4444]" />
            Flagged Anomalies
          </span>
        </div>
      </Card>

      {/* Risk Distribution Breakdown */}
      <Card className="flex flex-col justify-between lg:col-span-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-white">
              Risk Breakdown
            </h3>
            <Badge variant="demo">Demo</Badge>
          </div>
          <p className="mt-1 text-xs text-[#A3A3A3]">
            Current portfolio trust distribution
          </p>

          <div className="mt-6 space-y-4">
            {[
              { label: 'Verified (Low Risk)', pct: 74, color: 'bg-[#22C55E]' },
              { label: 'Pending Review', pct: 16, color: 'bg-[#F59E0B]' },
              { label: 'Flagged / Scam Alert', pct: 10, color: 'bg-[#EF4444]' },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-white">{row.label}</span>
                  <span className="font-semibold text-[#A3A3A3]">{row.pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B0B0B]">
                  <div
                    className={`h-full rounded-full ${row.color}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-white/10 bg-[#0B0B0B] p-3 text-[11px] text-[#A3A3A3]">
          Metrics shown use fictional sample data for Module 1 frontend preview.
        </div>
      </Card>
    </div>
  )
}
