import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { FormInput } from '../../components/forms/FormInput'
import { useToast } from '../../hooks/useToast'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password.length < 6) {
      setError('New password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    toast.success('Demo password reset simulated successfully.')
    navigate('/login')
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Frontend UI preview for completing password reset."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        ) : null}
        <FormInput
          label="New Password"
          name="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 6 characters"
        />
        <FormInput
          label="Confirm New Password"
          name="confirm"
          type="password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Repeat new password"
        />
        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep"
        >
          <KeyRound className="h-4 w-4" />
          Update Password (Demo)
        </button>
      </form>
      <p className="mt-5 text-center text-xs text-slate-muted">
        <Link to="/login" className="font-semibold text-violet-royal hover:text-violet-hover">
          Return to login
        </Link>
      </p>
    </AuthLayout>
  )
}
