import { ShieldCheck } from 'lucide-react'

/**
 * Clean enterprise authentication shell preserving Stage 1 Midnight Navy + Soft White identity.
 */
export function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-soft-white lg:grid-cols-12">
      {/* Left Brand Panel (Desktop) */}
      <div className="relative hidden flex-col justify-between bg-navy-midnight p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-royal text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 19V5L13.5 19V5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="18.5" cy="6.5" r="2.2" fill="#14B8A6" />
            </svg>
          </div>
          <div>
            <div className="text-base font-bold tracking-[0.08em]">NEXORA</div>
            <div className="text-[10.5px] tracking-wider text-slate-400">OPERATIONS OS</div>
          </div>
        </div>

        <div className="max-w-md space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-accent">
            <ShieldCheck className="h-3.5 w-3.5" />
            Enterprise Frontend Preview
          </span>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Unified operations for modern enterprise teams.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Manage employees, departments, projects, tasks, CRM accounts, AED invoicing,
            reports, and simulated AI insights in one cohesive workspace.
          </p>
        </div>

        <p className="text-xs text-slate-400">
          Demo authentication uses localStorage only. No backend server required.
        </p>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-10">
        {/* Compact Brand Mark on Mobile/Tablet */}
        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-royal text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 19V5L13.5 19V5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="18.5" cy="6.5" r="2.2" fill="#14B8A6" />
            </svg>
          </div>
          <span className="text-base font-bold tracking-[0.08em] text-navy-midnight">NEXORA</span>
        </div>

        <div className="w-full max-w-md rounded-2xl border border-border-light bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold tracking-tight text-navy-midnight sm:text-2xl">
              {title}
            </h2>
            {subtitle ? <p className="mt-1 text-sm text-slate-muted">{subtitle}</p> : null}
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}
