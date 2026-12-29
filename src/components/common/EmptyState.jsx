import { Inbox } from 'lucide-react'

/**
 * Clean empty state shown when searches, filters, or lists return no items.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria, or create a new record.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft-white text-slate-muted ring-1 ring-border-light">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-navy-midnight">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-muted">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
