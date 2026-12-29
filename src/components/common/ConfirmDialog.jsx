import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

/**
 * Reusable confirmation dialog for destructive actions (delete, reset, clear).
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to continue? This cannot be undone.',
  confirmLabel = 'Delete',
  tone = 'danger',
}) {
  const buttonClass =
    tone === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-navy-midnight hover:bg-navy-deep text-white'

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark transition-colors hover:bg-soft-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors ${buttonClass}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            tone === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-violet-soft text-violet-royal'
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm leading-relaxed text-slate-muted">{message}</p>
      </div>
    </Modal>
  )
}
