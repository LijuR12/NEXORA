import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

const TONE_STYLES = {
  violet: 'bg-violet-soft text-violet-royal',
  teal: 'bg-teal-soft text-teal-accent',
  navy: 'bg-slate-100 text-navy-deep',
  amber: 'bg-amber-50 text-amber-600',
}

/**
 * Reusable KPI summary card for the Dashboard and module overviews.
 * Keeps spacing, typography, tabular numerals, and hover lift consistent.
 */
export function StatCard({
  label,
  value,
  trend,
  trendDirection = 'up',
  helperText,
  icon: Icon,
  tone = 'violet',
}) {
  const isPositive = trendDirection === 'up'

  return (
    <div className="group rounded-2xl border border-border-light bg-surface-card p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/80 hover:shadow-[var(--shadow-card-hover)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-slate-muted">{label}</p>
          <p className="tabular-nums mt-2 text-2xl font-bold tracking-tight text-navy-midnight xl:text-[26px]">
            {value}
          </p>
        </div>
        {Icon ? (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${TONE_STYLES[tone] || TONE_STYLES.violet}`}
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
          </div>
        ) : null}
      </div>

      {(trend || helperText) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {trend ? (
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold ${
                isPositive
                  ? 'bg-teal-soft text-teal-700'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {trend}
            </span>
          ) : null}
          {helperText ? <span className="text-slate-muted">{helperText}</span> : null}
        </div>
      )}
    </div>
  )
}
