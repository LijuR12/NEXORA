import { ChevronDown } from 'lucide-react'

/**
 * Reusable labeled select input with inline validation message support.
 */
export function SelectInput({
  label,
  name,
  value,
  onChange,
  options,
  error,
  required,
  disabled = false,
  placeholder,
  className = '',
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label ? (
        <label htmlFor={name} className="block text-xs font-semibold text-navy-midnight">
          {label}
          {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}

      <div className="relative">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`h-10 w-full appearance-none rounded-xl border bg-white pl-3.5 pr-9 text-sm text-slate-dark transition-colors focus:border-violet-royal focus:outline-none disabled:bg-soft-white disabled:text-slate-muted ${
            error ? 'border-rose-400 focus:border-rose-500' : 'border-border-light'
          }`}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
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

      {error ? <p className="text-[11.5px] font-medium text-rose-600">{error}</p> : null}
    </div>
  )
}
