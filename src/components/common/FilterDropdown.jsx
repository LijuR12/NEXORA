import { ChevronDown } from 'lucide-react'

/**
 * Reusable filter select dropdown with consistent enterprise styling.
 */
export function FilterDropdown({ value, onChange, options, label, className = '' }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      {label ? <span className="sr-only">{label}</span> : null}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label || 'Filter'}
        className="h-10 w-full appearance-none rounded-xl border border-border-light bg-white pl-3.5 pr-9 text-[13px] font-medium text-slate-dark transition-colors hover:border-slate-300 focus:border-violet-royal focus:outline-none"
      >
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value
          const text = typeof opt === 'string' ? opt : opt.label
          return (
            <option key={val} value={val}>
              {text}
            </option>
          )
        })}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" />
    </div>
  )
}
