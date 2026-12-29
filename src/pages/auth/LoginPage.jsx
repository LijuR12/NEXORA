import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { FormInput } from '../../components/forms/FormInput'
import { DEMO_USERS } from '../../data/seedData'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'

export function LoginPage() {
  const { login } = useApp()
  const { logActivity } = useData()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('admin@nexora.ae')
  const [password, setPassword] = useState('Password@123')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.')
      return
    }
    const result = login(email, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    logActivity('Login', 'Signed in to NEXORA Workspace (demo auth)', result.user.name, result.user.role)
    toast.success(`Welcome back, ${result.user.name}!`)
    navigate(redirectTo, { replace: true })
  }

  const handleQuickFill = (user) => {
    setEmail(user.email)
    setPassword(user.password)
    setError('')
  }

  return (
    <AuthLayout
      title="Sign in to NEXORA"
      subtitle="Frontend demo simulation — pick any role below or enter credentials."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        ) : null}

        <FormInput
          label="Email Address"
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@nexora.ae"
        />

        <div className="relative">
          <FormInput
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-[30px] text-slate-muted hover:text-navy-midnight"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-slate-muted">
            <input type="checkbox" defaultChecked className="rounded border-border-light accent-violet-royal" />
            Remember session (localStorage)
          </label>
          <Link to="/forgot-password" className="font-semibold text-violet-royal hover:text-violet-hover">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-deep"
        >
          <LogIn className="h-4 w-4" />
          Sign In
        </button>
      </form>

      {/* Quick Demo Role Accounts */}
      <div className="mt-6 border-t border-border-light pt-5">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
          Quick Demo Accounts (Password: Password@123)
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {DEMO_USERS.map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => handleQuickFill(user)}
              className={`rounded-xl border px-2.5 py-2 text-left text-xs transition-colors ${
                email === user.email
                  ? 'border-violet-royal bg-violet-soft text-violet-royal'
                  : 'border-border-light bg-soft-white text-slate-dark hover:bg-slate-100'
              }`}
            >
              <div className="font-bold">{user.role}</div>
              <div className="truncate text-[10.5px] opacity-80">{user.email}</div>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-slate-muted">
        Need an account?{' '}
        <Link to="/register" className="font-semibold text-violet-royal hover:text-violet-hover">
          Create demo account
        </Link>
      </p>
    </AuthLayout>
  )
}
