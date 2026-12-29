import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Reusable pagination control for tables and directories.
 */
export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  if (totalItems === 0 || totalPages <= 1) return null

  const start = (currentPage - 1) * pageSize + 1
  const end = Math.min(totalItems, currentPage * pageSize)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-light px-5 py-3.5 text-xs text-slate-muted sm:px-6">
      <p className="tabular-nums">
        Showing <span className="font-semibold text-navy-midnight">{start}</span>–
        <span className="font-semibold text-navy-midnight">{end}</span> of{' '}
        <span className="font-semibold text-navy-midnight">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-light bg-white text-slate-dark transition-colors hover:bg-soft-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="tabular-nums px-2 font-medium text-navy-midnight">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-light bg-white text-slate-dark transition-colors hover:bg-soft-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
