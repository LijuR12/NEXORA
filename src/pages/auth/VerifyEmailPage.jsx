import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, MailCheck } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { useApp } from '../../hooks/useApp'
import { useToast } from '../../hooks/useToast'

export function VerifyEmailPage() {
  const { currentUser, updateProfile } = useApp()
  const toast = useToast()
  const navigate = useNavigate()

  const handleVerifyNow = () => {
    updateProfile({ emailVerified: true })
    toast.success('Email verified (frontend demo simulation).')
    navigate('/dashboard')
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Simulated verification checkpoint before entering the workspace."
    >
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-soft text-violet-royal">
          <MailCheck className="h-7 w-7" />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm text-slate-dark">
            We prepared a simulated verification step for:
          </p>
          <p className="text-sm font-bold text-navy-midnight">{currentUser?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleVerifyNow}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-royal px-4 text-sm font-semibold text-white hover:bg-violet-hover"
        >
          <CheckCircle2 className="h-4 w-4" />
          Mark Email as Verified (Demo)
        </button>
        <p className="text-xs text-slate-muted">
          <Link to="/dashboard" className="font-semibold text-slate-dark hover:text-violet-royal">
            Skip to Dashboard
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
