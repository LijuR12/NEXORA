import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { FormInput } from '../../components/forms/FormInput'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setSent(true)
  }

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Simulated password recovery workflow (no real email is sent)."
    >
      {sent ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-soft text-teal-accent">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-navy-midnight">Reset link simulated</h3>
          <p className="text-sm text-slate-muted">
            If this were connected to a mail server, a reset link would be sent to{' '}
            <span className="font-semibold text-slate-dark">{email}</span>.
          </p>
          <Link
            to="/reset-password"
            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-violet-royal px-4 text-sm font-semibold text-white hover:bg-violet-hover"
          >
            Preview Reset Password Screen
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            label="Registered Email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
            placeholder="admin@nexora.ae"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep"
          >
            <Mail className="h-4 w-4" />
            Send Reset Instructions (Demo)
          </button>
        </form>
      )}

      <div className="mt-5 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-navy-midnight"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
