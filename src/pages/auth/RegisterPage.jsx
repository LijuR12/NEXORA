import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { FormInput } from '../../components/forms/FormInput'
import { SelectInput } from '../../components/forms/SelectInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'

export function RegisterPage() {
  const { register } = useApp()
  const { departments, logActivity } = useData()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'EMPLOYEE',
    department: departments[0]?.name || 'Engineering',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Full name is required.'
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'Valid email is required.'
    if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const res = register(form)
    if (!res.ok) {
      setErrors({ email: res.error })
      return
    }
    logActivity('Login', `Registered new demo account (${res.user.email})`, res.user.name, res.user.role)
    toast.success('Demo account created. Please verify your email.')
    navigate('/verify-email')
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Registers a local demo account stored in your browser."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="Full Name"
          name="name"
          required
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="Sara Al Suwaidi"
        />
        <FormInput
          label="Work Email"
          name="email"
          type="email"
          required
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="sara@nexora.ae"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput
            label="Role"
            name="role"
            value={form.role}
            onChange={handleChange}
            options={['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE', 'FINANCE']}
          />
          <SelectInput
            label="Department"
            name="department"
            value={form.department}
            onChange={handleChange}
            options={departments.map((d) => d.name)}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormInput
            label="Password"
            name="password"
            type="password"
            required
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            placeholder="Min 6 chars"
          />
          <FormInput
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            required
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            placeholder="Repeat password"
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-deep"
        >
          <UserPlus className="h-4 w-4" />
          Create Demo Account
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-violet-royal hover:text-violet-hover">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
