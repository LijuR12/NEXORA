import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { REVENUE_SERIES } from '../../data/mockDashboardData'
import { formatCompactNumber, formatCurrency } from '../../utils/formatters'
import { Card, CardBody, CardHeader } from '../common/Card'

const RANGE_OPTIONS = [
  { key: '6m', label: '6M' },
  { key: '12m', label: '12M' },
  { key: 'quarterly', label: 'Quarterly' },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-border-light bg-white px-3.5 py-2.5 shadow-[var(--shadow-dropdown)]">
      <p className="mb-1.5 text-xs font-semibold text-navy-midnight">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-slate-muted">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="tabular-nums font-semibold text-slate-dark">
              {formatCurrency(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Revenue analytics area chart with interactive period filter (6M / 12M / Quarterly).
 * Uses Recharts ResponsiveContainer so it scales cleanly from desktop down to mobile.
 */
export function RevenueChart() {
  const [range, setRange] = useState('12m')
  const data = REVENUE_SERIES[range] || REVENUE_SERIES['12m']

  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0)
  const totalCollected = data.reduce((sum, item) => sum + item.collected, 0)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Revenue Analytics"
        subtitle="Billed revenue vs collected invoices (AED)"
        action={
          <div
            role="tablist"
            aria-label="Revenue timeframe"
            className="inline-flex rounded-xl border border-border-light bg-soft-white p-1"
          >
            {RANGE_OPTIONS.map((option) => {
              const active = range === option.key
              return (
                <button
                  key={option.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRange(option.key)}
                  className={`min-h-7 rounded-lg px-2.5 text-xs font-semibold transition-colors sm:px-3 ${
                    active
                      ? 'bg-white text-navy-midnight shadow-xs'
                      : 'text-slate-muted hover:text-slate-dark'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        }
      />

      <CardBody className="flex flex-1 flex-col gap-5">
        {/* Inline Summary Strip */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-royal" />
            <span className="text-slate-muted">Billed:</span>
            <span className="tabular-nums font-semibold text-navy-midnight">
              {formatCurrency(totalRevenue)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-accent" />
            <span className="text-slate-muted">Collected:</span>
            <span className="tabular-nums font-semibold text-navy-midnight">
              {formatCurrency(totalCollected)}
            </span>
          </div>
        </div>

        {/* Chart Area */}
        <div className="h-[260px] w-full min-w-0 sm:h-[290px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="nexoraRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6d5dfb" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#6d5dfb" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="nexoraCollectedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.01} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="period"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 11.5 }}
                tickFormatter={formatCompactNumber}
                width={52}
              />
              <Tooltip content={<CustomTooltip />} />

              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#6d5dfb"
                strokeWidth={2.25}
                fill="url(#nexoraRevenueFill)"
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
              />
              <Area
                type="monotone"
                dataKey="collected"
                name="Collected"
                stroke="#14b8a6"
                strokeWidth={2}
                fill="url(#nexoraCollectedFill)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: '#ffffff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  )
}
