import { useEffect } from 'react'
import { X } from 'lucide-react'

const SIZE_MAP = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

/**
 * Accessible, responsive modal dialog. Closes on Escape key or backdrop click.
 */
export function Modal({ open, onClose, title, subtitle, size = 'md', children, footer }) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-navy-midnight/50 backdrop-blur-[2px]"
      />

      {/* Panel */}
      <div
        className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-border-light bg-white shadow-2xl ${
          SIZE_MAP[size] || SIZE_MAP.md
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border-light px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h3 className="text-base font-bold tracking-tight text-navy-midnight sm:text-lg">
              {title}
            </h3>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-slate-muted">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-muted transition-colors hover:bg-soft-white hover:text-navy-midnight"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="nexora-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>

        {footer ? (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-border-light bg-soft-white/70 px-5 py-3.5 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
