/**
 * Reusable status, category, and priority pill badge across all 14 modules.
 */
const BADGE_MAP = {
  Completed: 'bg-teal-soft text-teal-800 border-teal-200/70',
  Paid: 'bg-teal-soft text-teal-800 border-teal-200/70',
  Active: 'bg-teal-soft text-teal-800 border-teal-200/70',
  'In Progress': 'bg-violet-soft text-violet-royal border-violet-200/80',
  Review: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  Planning: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Prospect: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'To Do': 'bg-slate-100 text-slate-700 border-slate-200',
  'On Hold': 'bg-amber-50 text-amber-700 border-amber-200/70',
  'On Leave': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Unpaid: 'bg-amber-50 text-amber-700 border-amber-200/80',
  'At Risk': 'bg-rose-50 text-rose-700 border-rose-200/80',
  Delayed: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Overdue: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Urgent: 'bg-rose-100 text-rose-800 border-rose-300/70',
  High: 'bg-rose-50 text-rose-700 border-rose-200/70',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
  Project: 'bg-violet-soft text-violet-royal border-violet-200/60',
  Finance: 'bg-teal-soft text-teal-800 border-teal-200/60',
  Invoice: 'bg-teal-soft text-teal-800 border-teal-200/60',
  HR: 'bg-sky-50 text-sky-700 border-sky-200/60',
  Employee: 'bg-sky-50 text-sky-700 border-sky-200/60',
  Task: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
  Login: 'bg-slate-100 text-navy-deep border-slate-200',
  Security: 'bg-rose-50 text-rose-700 border-rose-200/60',
  System: 'bg-slate-100 text-slate-700 border-slate-200',
  ADMIN: 'bg-navy-midnight text-white border-navy-midnight',
  MANAGER: 'bg-violet-soft text-violet-royal border-violet-200/70',
  FINANCE: 'bg-teal-soft text-teal-800 border-teal-200/70',
  EMPLOYEE: 'bg-slate-100 text-slate-700 border-slate-200',
}

export function StatusBadge({ label, className = '' }) {
  const styles = BADGE_MAP[label] || 'bg-slate-100 text-slate-700 border-slate-200'

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles} ${className}`}
    >
      {label}
    </span>
  )
}
