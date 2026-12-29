import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Eye, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { Card, CardBody } from '../../components/common/Card'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'
import { FilterDropdown } from '../../components/common/FilterDropdown'
import { Modal } from '../../components/common/Modal'
import { PageHeader } from '../../components/common/PageHeader'
import { SearchBar } from '../../components/common/SearchBar'
import { StatusBadge } from '../../components/common/StatusBadge'
import { FormInput } from '../../components/forms/FormInput'
import { SelectInput } from '../../components/forms/SelectInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { formatCurrency } from '../../utils/formatters'

const EMPTY_DEPT = {
  name: '',
  code: '',
  managerName: '',
  description: '',
  budget: 500000,
  performance: 90,
  status: 'Active',
}

export function DepartmentsPage() {
  const { currentUser } = useApp()
  const { departments, employees, settings, addDepartment, updateDepartment, deleteDepartment } = useData()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_DEPT)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return departments.filter((d) => {
      const matchSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        (d.managerName || '').toLowerCase().includes(q)
      const matchStatus = statusFilter === 'All' || d.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [departments, search, statusFilter])

  const openAdd = () => {
    setEditing(null)
    setForm({ ...EMPTY_DEPT, managerName: employees[0]?.name || '' })
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (dept) => {
    setEditing(dept)
    setForm({ ...dept })
    setErrors({})
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Department name is required.'
    if (!form.code.trim()) nextErrors.code = 'Code is required.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    const payload = {
      ...form,
      code: form.code.toUpperCase(),
      budget: Number(form.budget) || 0,
      performance: Math.min(100, Math.max(0, Number(form.performance) || 0)),
    }
    if (editing) {
      updateDepartment(editing.id, payload, currentUser)
      toast.success(`Updated ${payload.name}.`)
    } else {
      addDepartment(payload, currentUser)
      toast.success(`Created ${payload.name}.`)
    }
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Organization"
        title="Department Management"
        subtitle="Manage business units, assigned managers, budgets, and team rosters."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep"
          >
            <Plus className="h-4 w-4" />
            Create Department
          </button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search departments or managers..."
            className="sm:max-w-sm"
          />
          <FilterDropdown
            label="Filter status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={['All', 'Active', 'Inactive']}
            className="sm:ml-auto"
          />
        </div>
      </Card>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((dept) => {
            const members = employees.filter((e) => e.department === dept.name)
            return (
              <Card key={dept.id} className="flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
                <CardBody className="flex flex-1 flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-soft text-violet-royal">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <Link to={`/departments/${dept.id}`} className="truncate text-base font-bold text-navy-midnight hover:text-violet-royal">
                          {dept.name}
                        </Link>
                        <p className="text-xs font-medium text-slate-muted">{dept.code} · {dept.id}</p>
                      </div>
                    </div>
                    <StatusBadge label={dept.status} />
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-muted">
                    {dept.description || 'No description provided.'}
                  </p>

                  <div className="space-y-2 rounded-xl bg-soft-white p-3 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-muted">Manager</span>
                      <span className="font-semibold text-navy-midnight">{dept.managerName || 'Unassigned'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-muted">Team Size</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-navy-midnight">
                        <Users className="h-3.5 w-3.5 text-teal-accent" />
                        {members.length} members
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-muted">Annual Budget</span>
                      <span className="tabular-nums font-semibold text-navy-midnight">
                        {formatCurrency(dept.budget, settings.currency)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-muted">Performance Score</span>
                      <span className="tabular-nums font-bold text-navy-midnight">{dept.performance}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-teal-accent" style={{ width: `${dept.performance}%` }} />
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-border-light pt-3">
                    <Link to={`/departments/${dept.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-violet-royal hover:text-violet-hover">
                      <Eye className="h-3.5 w-3.5" /> View details
                    </Link>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => openEdit(dept)} aria-label={`Edit ${dept.name}`} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft hover:text-violet-royal">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(dept)} aria-label={`Delete ${dept.name}`} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <EmptyState title="No departments found" description="Try another search query or create a department." />
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Department'}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark hover:bg-soft-white">Cancel</button>
            <button type="submit" form="dept-form" className="min-h-10 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
              {editing ? 'Save Changes' : 'Create Department'}
            </button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput label="Department Name" name="name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} />
            <FormInput label="Department Code" name="code" required value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} error={errors.code} placeholder="e.g., ENG" />
          </div>
          <SelectInput
            label="Department Manager"
            name="managerName"
            value={form.managerName}
            onChange={(e) => setForm((f) => ({ ...f, managerName: e.target.value }))}
            options={employees.map((e) => e.name)}
          />
          <FormInput label="Description" name="description" multiline value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormInput label={`Budget (${settings.currency})`} name="budget" type="number" min="0" value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))} />
            <FormInput label="Performance (%)" name="performance" type="number" min="0" max="100" value={form.performance} onChange={(e) => setForm((f) => ({ ...f, performance: e.target.value }))} />
            <SelectInput label="Status" name="status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={['Active', 'Inactive']} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete department?"
        message={`Remove ${deleteTarget?.name} from the organization list?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteDepartment(deleteTarget.id, deleteTarget.name, currentUser)
          toast.info(`Deleted ${deleteTarget.name}.`)
        }}
      />
    </div>
  )
}
