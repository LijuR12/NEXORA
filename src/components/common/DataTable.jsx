import { EmptyState } from './EmptyState'

/**
 * Reusable responsive DataTable.
 * - On md+ screens: renders a crisp horizontal-scrolling enterprise table.
 * - On mobile (<md): renders `renderMobileCard(row)` if provided, avoiding awkward squished tables.
 */
export function DataTable({
  columns,
  rows,
  keyField = 'id',
  renderMobileCard,
  emptyTitle,
  emptyDescription,
  emptyAction,
}) {
  if (!rows || rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }

  return (
    <>
      {/* Desktop & Tablet Table */}
      <div
        className={`nexora-scrollbar overflow-x-auto ${
          renderMobileCard ? 'hidden md:block' : 'block'
        }`}
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border-light bg-soft-white/80 text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`whitespace-nowrap px-4 py-3 first:pl-6 last:pr-6 ${
                    col.align === 'right' ? 'text-right' : ''
                  } ${col.headerClassName || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light/70 text-[13.5px]">
            {rows.map((row) => (
              <tr
                key={row[keyField]}
                className="transition-colors hover:bg-soft-white/60"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 first:pl-6 last:pr-6 ${
                      col.align === 'right' ? 'text-right' : ''
                    } ${col.cellClassName || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card Layout */}
      {renderMobileCard ? (
        <div className="divide-y divide-border-light md:hidden">
          {rows.map((row) => (
            <div key={row[keyField]} className="p-4">
              {renderMobileCard(row)}
            </div>
          ))}
        </div>
      ) : null}
    </>
  )
}
