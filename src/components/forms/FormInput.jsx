/**
 * Reusable labeled form input / textarea with inline validation message support.
 */
export function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required,
  multiline = false,
  rows = 3,
  disabled = false,
  min,
  max,
  step,
  helperText,
  className = '',
}) {
  const inputClasses = `w-full rounded-xl border bg-white px-3.5 text-sm text-slate-dark placeholder:text-slate-muted transition-colors focus:border-violet-royal focus:outline-none disabled:bg-soft-white disabled:text-slate-muted ${
    error ? 'border-rose-400 focus:border-rose-500' : 'border-border-light'
  }`

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label ? (
        <label htmlFor={name} className="block text-xs font-semibold text-navy-midnight">
          {label}
          {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
        </label>
      ) : null}

      {multiline ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`${inputClasses} py-2.5 leading-relaxed`}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          className={`${inputClasses} h-10`}
        />
      )}

      {error ? (
        <p className="text-[11.5px] font-medium text-rose-600">{error}</p>
      ) : helperText ? (
        <p className="text-[11.5px] text-slate-muted">{helperText}</p>
      ) : null}
    </div>
  )
}
