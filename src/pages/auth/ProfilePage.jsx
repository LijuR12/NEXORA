import { useState } from 'react'
import { Camera, KeyRound, Save, ShieldCheck, Trash2 } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { FormInput } from '../../components/forms/FormInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { getInitials } from '../../utils/formatters'

export function ProfilePage() {
  const { currentUser, updateProfile, changePassword } = useApp()
  const { logActivity } = useData()
  const toast = useToast()

  const [profile, setProfile] = useState({
    name: currentUser.name || '',
    jobTitle: currentUser.jobTitle || '',
    department: currentUser.department || '',
    phone: currentUser.phone || '',
    location: currentUser.location || '',
    bio: currentUser.bio || '',
  })

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' })
  const [pwError, setPwError] = useState('')

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1_500_000) {
      toast.error('Please pick an image smaller than 1.5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      updateProfile({ avatar: String(reader.result) })
      toast.success('Profile avatar preview updated.')
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    if (!profile.name.trim()) {
      toast.error('Full name cannot be empty.')
      return
    }
    updateProfile(profile)
    logActivity('Employee', `Updated own profile details`, profile.name, currentUser.role)
    toast.success('Profile saved to localStorage.')
  }

  const handlePasswordChange = (e) => {
    e.preventDefault()
    setPwError('')
    if (pwForm.next.length < 6) {
      setPwError('New password must be at least 6 characters.')
      return
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwError('New passwords do not match.')
      return
    }
    const res = changePassword(pwForm.current, pwForm.next)
    if (!res.ok) {
      setPwError(res.error)
      return
    }
    setPwForm({ current: '', next: '', confirm: '' })
    logActivity('Security', 'Changed account password (demo)', currentUser.name, currentUser.role)
    toast.success('Password updated in demo session.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        subtitle="Manage your personal information, avatar preview, and demo password."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Avatar Summary */}
        <Card className="xl:col-span-4">
          <CardBody className="flex flex-col items-center text-center">
            <div className="relative">
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-24 w-24 rounded-2xl object-cover ring-2 ring-border-light"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-navy-midnight text-2xl font-bold text-teal-accent">
                  {getInitials(currentUser.name)}
                </div>
              )}
              <label className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white bg-violet-royal text-white shadow-md hover:bg-violet-hover">
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>

            <h3 className="mt-4 text-lg font-bold text-navy-midnight">{currentUser.name}</h3>
            <p className="text-xs text-slate-muted">{currentUser.email}</p>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <StatusBadge label={currentUser.role} />
              <StatusBadge label={currentUser.emailVerified ? 'Active' : 'Pending'} />
            </div>

            {currentUser.avatar ? (
              <button
                type="button"
                onClick={() => {
                  updateProfile({ avatar: '' })
                  toast.info('Avatar removed.')
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove photo
              </button>
            ) : null}

            <div className="mt-6 w-full space-y-2 border-t border-border-light pt-4 text-left text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-muted">Department</span>
                <span className="font-semibold text-slate-dark">{currentUser.department}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-muted">Location</span>
                <span className="font-semibold text-slate-dark">{currentUser.location}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-muted">Auth mode</span>
                <span className="inline-flex items-center gap-1 font-semibold text-violet-royal">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Demo (localStorage)
                </span>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Right Edit Forms */}
        <div className="space-y-6 xl:col-span-8">
          <Card>
            <CardHeader title="Edit Profile" subtitle="Changes persist locally across page refreshes." />
            <CardBody>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormInput
                    label="Full Name"
                    name="name"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  />
                  <FormInput
                    label="Job Title"
                    name="jobTitle"
                    value={profile.jobTitle}
                    onChange={(e) => setProfile((p) => ({ ...p, jobTitle: e.target.value }))}
                  />
                  <FormInput
                    label="Department"
                    name="department"
                    value={profile.department}
                    onChange={(e) => setProfile((p) => ({ ...p, department: e.target.value }))}
                  />
                  <FormInput
                    label="Phone"
                    name="phone"
                    value={profile.phone}
                    onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  />
                  <FormInput
                    label="Location"
                    name="location"
                    value={profile.location}
                    onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                    className="sm:col-span-2"
                  />
                  <FormInput
                    label="Bio"
                    name="bio"
                    multiline
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                    className="sm:col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep"
                >
                  <Save className="h-4 w-4" />
                  Save Profile
                </button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Change Password"
              subtitle="Current demo password is Password@123 unless updated."
            />
            <CardBody>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                {pwError ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {pwError}
                  </div>
                ) : null}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormInput
                    label="Current Password"
                    name="current"
                    type="password"
                    required
                    value={pwForm.current}
                    onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
                  />
                  <FormInput
                    label="New Password"
                    name="next"
                    type="password"
                    required
                    value={pwForm.next}
                    onChange={(e) => setPwForm((p) => ({ ...p, next: e.target.value }))}
                  />
                  <FormInput
                    label="Confirm Password"
                    name="confirm"
                    type="password"
                    required
                    value={pwForm.confirm}
                    onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-royal px-4 text-sm font-semibold text-white hover:bg-violet-hover"
                >
                  <KeyRound className="h-4 w-4" />
                  Update Password
                </button>
              </form>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
