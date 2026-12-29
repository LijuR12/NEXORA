/**
 * Reusable page header with title, subtitle, optional breadcrumb/back link, and actions.
 */
export function PageHeader({ title, subtitle, eyebrow, actions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-royal">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-0.5 text-xl font-bold tracking-tight text-navy-midnight sm:text-2xl">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-slate-muted">{subtitle}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      ) : null}
    </div>
  )
}
