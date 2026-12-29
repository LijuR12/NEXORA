/**
 * Subtle enterprise loading spinner for simulated async states.
 */
export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-8 text-sm text-slate-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-border-light border-t-violet-royal" />
      <span>{label}</span>
    </div>
  )
}
