/**
 * Reusable surface card container used across NEXORA modules.
 * Standardizes border radius, crisp light border, white card background,
 * and subtle enterprise shadow.
 */
export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-border-light bg-surface-card shadow-[var(--shadow-card)] ${className}`}
    >
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-start justify-between gap-3 border-b border-border-light/80 px-5 py-4 sm:px-6 ${className}`}
    >
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold tracking-tight text-slate-dark sm:text-base">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-slate-muted sm:text-[13px]">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function CardBody({ children, className = '' }) {
  return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>
}
