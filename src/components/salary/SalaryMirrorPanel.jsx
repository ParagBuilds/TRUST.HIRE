import { useMemo, useState } from 'react'
import { BarChart3, Lock, ShieldCheck } from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import Card from '../ui/Card'
import Badge from '../ui/Badge'

const MIN_GROUP_SIZE = 10

function formatUsd(amount) {
  return `$${Number(amount || 0).toLocaleString()}`
}

export default function SalaryMirrorPanel() {
  const { demoState } = useDemo()
  const [roleFilter, setRoleFilter] = useState('All')
  const [expFilter, setExpFilter] = useState('All')

  const records = useMemo(
    () => (Array.isArray(demoState.salaryRecords) ? demoState.salaryRecords : []),
    [demoState.salaryRecords],
  )

  const roles = useMemo(
    () => ['All', ...new Set(records.map((r) => r.role))],
    [records],
  )
  const experiences = useMemo(
    () => ['All', ...new Set(records.map((r) => r.experience))],
    [records],
  )

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const matchRole = roleFilter === 'All' || r.role === roleFilter
      const matchExp = expFilter === 'All' || r.experience === expFilter
      return matchRole && matchExp
    })
  }, [records, roleFilter, expFilter])

  const totalGroupSize = filtered.reduce((acc, r) => acc + (r.groupSize || 0), 0)
  const isPrivacyBlocked = filtered.length === 0 || totalGroupSize < MIN_GROUP_SIZE

  const aggregateStats = useMemo(() => {
    if (isPrivacyBlocked) return null
    const avg = Math.round(
      filtered.reduce((acc, r) => acc + r.avgCompensation * r.groupSize, 0) /
        totalGroupSize,
    )
    const min = Math.min(...filtered.map((r) => r.minCompensation))
    const max = Math.max(...filtered.map((r) => r.maxCompensation))
    const fixedPct = Math.round(
      filtered.reduce((acc, r) => acc + r.fixedPct * r.groupSize, 0) /
        totalGroupSize,
    )
    return {
      avg,
      min,
      max,
      fixedPct,
      variablePct: 100 - fixedPct,
    }
  }, [filtered, isPrivacyBlocked, totalGroupSize])

  const maxChartVal = Math.max(
    ...records.map((r) => r.avgCompensation || 0),
    1,
  )

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Salary Mirror Analytics
              </h2>
              <p className="text-xs text-[#A3A3A3]">
                Privacy-preserving aggregated compensation benchmarks (Fictional
                Demo Data).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
              className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 text-xs text-white focus:border-[#FACC15] focus:outline-none"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Roles' : r}
                </option>
              ))}
            </select>

            <select
              value={expFilter}
              onChange={(e) => setExpFilter(e.target.value)}
              aria-label="Filter by experience"
              className="rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 text-xs text-white focus:border-[#FACC15] focus:outline-none"
            >
              {experiences.map((exp) => (
                <option key={exp} value={exp}>
                  {exp === 'All' ? 'All Experience Levels' : exp}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FACC15]/25 bg-[#FACC15]/10 px-3.5 py-2 text-xs text-[#FFE45C]">
          <span>
            <strong>Privacy Guard:</strong> Minimum group-size threshold ={' '}
            {MIN_GROUP_SIZE} records. Individual salaries are never exposed.
          </span>
          <Badge variant="demo">Fictional Sample Data</Badge>
        </div>

        {isPrivacyBlocked ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#F59E0B]/40 bg-[#0B0B0B] px-6 py-12 text-center">
            <Lock className="h-8 w-8 text-[#F59E0B]" />
            <h3 className="mt-3 font-display text-base font-bold text-white">
              Privacy Threshold Active — Results Hidden
            </h3>
            <p className="mt-1.5 max-w-md text-xs text-[#A3A3A3]">
              The selected filter cohort has {totalGroupSize} record(s), which
              is below the minimum k-anonymity threshold of {MIN_GROUP_SIZE}.
              Broaden your filters to view aggregated benchmarks.
            </p>
          </div>
        ) : (
          <>
            {/* Aggregate KPI Cards */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4">
                <p className="text-xs text-[#A3A3A3]">Average Compensation</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-[#FACC15]">
                  {formatUsd(aggregateStats.avg)}
                </p>
                <p className="mt-1 text-[11px] text-[#A3A3A3]">
                  Cohort size: {totalGroupSize} anonymized records
                </p>
              </div>

              <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4">
                <p className="text-xs text-[#A3A3A3]">Compensation Range</p>
                <p className="mt-1 font-display text-xl font-extrabold text-white">
                  {formatUsd(aggregateStats.min)} &ndash;{' '}
                  {formatUsd(aggregateStats.max)}
                </p>
                <p className="mt-1 text-[11px] text-[#22C55E]">
                  Aggregated min/max band
                </p>
              </div>

              <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-4">
                <p className="text-xs text-[#A3A3A3]">Fixed vs. Variable</p>
                <p className="mt-1 font-display text-xl font-extrabold text-white">
                  {aggregateStats.fixedPct}% / {aggregateStats.variablePct}%
                </p>
                <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-[#171717]">
                  <div
                    className="bg-[#FACC15]"
                    style={{ width: `${aggregateStats.fixedPct}%` }}
                  />
                  <div
                    className="bg-[#22C55E]"
                    style={{ width: `${aggregateStats.variablePct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Interactive Role & Experience Comparison Chart */}
            <div className="mt-6 rounded-xl border border-[#262626] bg-[#0B0B0B] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-white">
                  Role &amp; Experience Comparison (Aggregated Cohorts &ge;{' '}
                  {MIN_GROUP_SIZE})
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#22C55E]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  k-Anonymity Enforced
                </span>
              </div>

              <div className="space-y-3">
                {filtered
                  .filter((r) => r.groupSize >= MIN_GROUP_SIZE)
                  .map((row) => {
                    const widthPct = Math.round(
                      (row.avgCompensation / maxChartVal) * 100,
                    )
                    return (
                      <div key={row.id} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-white">
                            {row.role}{' '}
                            <span className="text-[#A3A3A3]">
                              ({row.experience})
                            </span>
                          </span>
                          <span className="font-mono font-bold text-[#FACC15]">
                            {formatUsd(row.avgCompensation)} (n={row.groupSize})
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#171717]">
                          <div
                            className="h-full rounded-full bg-[#FACC15]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
