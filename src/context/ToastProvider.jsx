import { useCallback, useMemo, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { ToastContext } from './ToastContext'

const TOAST_STYLES = {
  success: {
    bg: 'border-teal-200 bg-white text-slate-dark',
    icon: CheckCircle2,
    iconColor: 'text-teal-accent',
  },
  error: {
    bg: 'border-rose-200 bg-white text-slate-dark',
    icon: AlertCircle,
    iconColor: 'text-rose-500',
  },
  info: {
    bg: 'border-violet-200 bg-white text-slate-dark',
    icon: Info,
    iconColor: 'text-violet-royal',
  },
}

/**
 * Global toast notification provider for crisp CRUD feedback across every module.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback((message, type = 'success', duration = 3400) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev.slice(-3), { id, message, type }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, duration)
  }, [])

  const value = useMemo(
    () => ({
      showToast,
      success: (msg) => showToast(msg, 'success'),
      error: (msg) => showToast(msg, 'error'),
      info: (msg) => showToast(msg, 'info'),
      dismiss,
    }),
    [showToast, dismiss]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Floating Toast Stack */}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info
          const Icon = style.icon
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-[var(--shadow-dropdown)] ${style.bg}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
              <p className="flex-1 text-[13px] font-medium leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-0.5 text-slate-muted hover:bg-soft-white hover:text-slate-dark"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
