import { useState } from 'react'
import { RotateCcw, Save, Upload } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { PageHeader } from '../../components/common/PageHeader'
import { FormInput } from '../../components/forms/FormInput'
import { SelectInput } from '../../components/forms/SelectInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'

const PERM_KEYS = ['view', 'create', 'edit', 'delete', 'export']

export function SettingsPage() {
  const { currentUser } = useApp()
  const { settings, updateSettings, resetSettings, resetAllDemoData } = useData()
  const toast = useToast()

  const [form, setForm] = useState(settings)
  const [confirmResetAll, setConfirmResetAll] = useState(false)
  const [confirmResetSettings, setConfirmResetSettings] = useState(false)

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1_500_000) {
      toast.error('Please pick a logo smaller than 1.5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((prev) => ({ ...prev, companyLogo: String(reader.result) }))
    reader.readAsDataURL(file)
  }

  const toggleNotifPref = (key) => {
    setForm((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: !prev.notifications[key] },
    }))
  }

  const togglePermission = (role, key) => {
    setForm((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [role]: { ...prev.permissions[role], [key]: !prev.permissions[role][key] },
      },
    }))
  }

  const handleSave = (e) => {
    e.preventDefault()
    updateSettings(form, currentUser)
    toast.success('System settings saved to localStorage.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="System Settings"
        subtitle="Manage company branding, localization, notifications, role permissions, and demo data."
        actions={
          <>
            <button
              type="button"
              onClick={() => setConfirmResetSettings(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-light bg-white px-3.5 text-xs font-semibold text-slate-dark hover:bg-soft-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Settings
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-navy-midnight px-4 text-xs font-semibold text-white hover:bg-navy-deep"
            >
              <Save className="h-4 w-4" /> Save All Changes
            </button>
          </>
        }
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Company Profile */}
        <Card>
          <CardHeader title="Company Profile" subtitle="Displayed across invoices, reports, and sidebar branding." />
          <CardBody className="space-y-5">
            <div className="flex flex-wrap items-center gap-4">
              {form.companyLogo ? (
                <img src={form.companyLogo} alt="Company logo" className="h-14 w-14 rounded-xl border border-border-light object-cover" />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-violet-royal text-lg font-bold text-white">N</div>
              )}
              <div className="space-y-1">
                <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl border border-border-light bg-white px-3 text-xs font-semibold text-navy-midnight hover:bg-soft-white">
                  <Upload className="h-3.5 w-3.5" /> Upload Logo Preview
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                {form.companyLogo ? (
                  <button type="button" onClick={() => setForm((f) => ({ ...f, companyLogo: '' }))} className="ml-3 text-xs font-medium text-rose-600 hover:underline">
                    Remove
                  </button>
                ) : null}
                <p className="text-[11px] text-slate-muted">Stored locally in browser preview (max 1.5 MB).</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput label="Company Name" name="companyName" value={form.companyName} onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))} />
              <FormInput label="Tax Registration Number (TRN)" name="taxNumber" value={form.taxNumber} onChange={(e) => setForm((f) => ({ ...f, taxNumber: e.target.value }))} />
              <FormInput label="Contact Email" name="companyEmail" type="email" value={form.companyEmail} onChange={(e) => setForm((f) => ({ ...f, companyEmail: e.target.value }))} />
              <FormInput label="Phone Number" name="companyPhone" value={form.companyPhone} onChange={(e) => setForm((f) => ({ ...f, companyPhone: e.target.value }))} />
              <FormInput label="Address" name="companyAddress" value={form.companyAddress} onChange={(e) => setForm((f) => ({ ...f, companyAddress: e.target.value }))} className="sm:col-span-2" />
            </div>
          </CardBody>
        </Card>

        {/* General & Localization */}
        <Card>
          <CardHeader title="General Preferences" subtitle="Currency, language, timezone, and interface preferences." />
          <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SelectInput label="Default Currency" name="currency" value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))} options={['AED', 'USD', 'EUR', 'GBP']} />
            <SelectInput label="Language (UI)" name="language" value={form.language} onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))} options={['English (UAE)', 'English (US)', 'Arabic (Preview)']} />
            <SelectInput label="Timezone" name="timezone" value={form.timezone} onChange={(e) => setForm((f) => ({ ...f, timezone: e.target.value }))} options={['Asia/Dubai (GST +04:00)', 'UTC', 'Europe/London']} />
            <SelectInput label="Theme Preference" name="theme" value={form.theme} onChange={(e) => setForm((f) => ({ ...f, theme: e.target.value }))} options={[{ value: 'light', label: 'Light Enterprise (Default)' }, { value: 'system', label: 'Match System (Future)' }]} />
          </CardBody>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader title="Notification Preferences" subtitle="Choose which alerts appear inside your demo workspace." />
          <CardBody className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(form.notifications).map(([key, enabled]) => (
              <label key={key} className="flex cursor-pointer items-center justify-between rounded-xl border border-border-light bg-soft-white px-4 py-3 text-xs font-semibold text-navy-midnight">
                <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => toggleNotifPref(key)}
                  className="h-4 w-4 accent-violet-royal"
                />
              </label>
            ))}
          </CardBody>
        </Card>

        {/* Role & Permission Matrix */}
        <Card>
          <CardHeader title="Role & Permission Matrix (UI Preview)" subtitle="Actual authorization must be enforced on your future Spring Boot backend." />
          <div className="nexora-scrollbar overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-light bg-soft-white text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
                  <th className="px-6 py-3">Role</th>
                  {PERM_KEYS.map((p) => (
                    <th key={p} className="px-4 py-3 text-center">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {Object.entries(form.permissions).map(([role, perms]) => (
                  <tr key={role}>
                    <td className="px-6 py-3 font-bold text-navy-midnight">{role}</td>
                    {PERM_KEYS.map((p) => (
                      <td key={p} className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(perms[p])}
                          onChange={() => togglePermission(role, p)}
                          aria-label={`${role} ${p}`}
                          className="h-4 w-4 accent-violet-royal"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </form>

      {/* Reset Demo Data Danger Zone */}
      <Card className="border-rose-200/80">
        <CardHeader title="Reset Demo Data" subtitle="Restore all employees, projects, tasks, customers, invoices, emails, and settings to initial seed values." />
        <CardBody className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-muted">
            Useful after testing CRUD flows before a demo or interview walkthrough.
          </p>
          <button
            type="button"
            onClick={() => setConfirmResetAll(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="h-4 w-4" /> Restore All Seed Data
          </button>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={confirmResetSettings}
        onClose={() => setConfirmResetSettings(false)}
        title="Reset settings?"
        message="Restore company profile, currency, and permission settings to their defaults?"
        confirmLabel="Reset Settings"
        tone="primary"
        onConfirm={() => {
          resetSettings(currentUser)
          toast.info('Settings restored to defaults.')
          window.location.reload()
        }}
      />

      <ConfirmDialog
        open={confirmResetAll}
        onClose={() => setConfirmResetAll(false)}
        title="Restore all demo data?"
        message="All local edits across employees, departments, projects, tasks, CRM, invoices, emails, and notifications will be replaced with the original sample dataset."
        confirmLabel="Restore Seed Data"
        onConfirm={() => {
          resetAllDemoData()
          toast.success('All demo data restored.')
          window.location.reload()
        }}
      />
    </div>
  )
}
