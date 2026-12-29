import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, LayoutGrid, List, Pencil, Plus, Trash2 } from 'lucide-react'
import { Card, CardBody } from '../../components/common/Card'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DataTable } from '../../components/common/DataTable'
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
import { formatCurrency, formatShortDate, getInitials } from '../../utils/formatters'

const PROJECT_STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled']

const EMPTY_PROJECT = {
  name: '',
  description: '',
  customerId: '',
  client: '',
  manager: '',
  department: '',
  teamMembers: [],
  startDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  budget: 100000,
  status: 'Planning',
  progress: 0,
}

function progressBarColor(status) {
  if (status === 'Completed') return 'bg-teal-accent'
  if (status === 'On Hold') return 'bg-amber-500'
  if (status === 'Cancelled') return 'bg-slate-400'
  return 'bg-violet-royal'
}

export function ProjectsPage() {
  const { currentUser } = useApp()
  const { projects, customers, employees, departments, settings, addProject, updateProject, deleteProject } = useData()
  const toast = useToast()

  const [view, setView] = useState('grid')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_PROJECT)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return projects.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.manager.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      const matchStatus = statusFilter === 'All' || p.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [projects, search, statusFilter])

  const openAdd = () => {
    setEditing(null)
    setForm({
      ...EMPTY_PROJECT,
      customerId: customers[0]?.id || '',
      client: customers[0]?.companyName || '',
      manager: employees[0]?.name || '',
      department: departments[0]?.name || '',
    })
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (project) => {
    setEditing(project)
    setForm({ ...project, teamMembers: project.teamMembers || [] })
    setErrors({})
    setModalOpen(true)
  }

  const toggleTeamMember = (empId) => {
    setForm((prev) => {
      const exists = prev.teamMembers.includes(empId)
      return {
        ...prev,
        teamMembers: exists
          ? prev.teamMembers.filter((id) => id !== empId)
          : [...prev.teamMembers, empId],
      }
    })
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Project name is required.'
    if (!form.dueDate) nextErrors.dueDate = 'Due date is required.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    const matchedCustomer = customers.find((c) => c.id === form.customerId)
    const payload = {
      ...form,
      client: matchedCustomer ? matchedCustomer.companyName : form.client || 'Internal',
      progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
      budget: Number(form.budget) || 0,
    }
    if (editing) {
      updateProject(editing.id, payload, currentUser)
      toast.success(`Updated project "${payload.name}".`)
    } else {
      addProject(payload, currentUser)
      toast.success(`Created project "${payload.name}".`)
    }
    setModalOpen(false)
  }

  const columns = [
    {
      key: 'name',
      header: 'Project',
      render: (p) => (
        <Link to={`/projects/${p.id}`} className="group block min-w-0">
          <p className="truncate font-semibold text-navy-midnight group-hover:text-violet-royal">{p.name}</p>
          <p className="truncate text-xs text-slate-muted">{p.id} · {p.client}</p>
        </Link>
      ),
    },
    { key: 'manager', header: 'Manager', render: (p) => <span className="whitespace-nowrap text-xs text-slate-dark">{p.manager}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge label={p.status} /> },
    {
      key: 'progress',
      header: 'Progress',
      render: (p) => (
        <div className="flex min-w-28 items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${progressBarColor(p.status)}`} style={{ width: `${p.progress}%` }} />
          </div>
          <span className="tabular-nums w-8 text-right text-xs font-semibold">{p.progress}%</span>
        </div>
      ),
    },
    { key: 'budget', header: 'Budget', render: (p) => <span className="tabular-nums whitespace-nowrap font-medium">{formatCurrency(p.budget, settings.currency)}</span> },
    { key: 'dueDate', header: 'Due Date', render: (p) => <span className="whitespace-nowrap text-xs text-slate-muted">{formatShortDate(p.dueDate)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="flex justify-end gap-1">
          <Link to={`/projects/${p.id}`} className="rounded-lg p-1.5 text-slate-muted hover:bg-soft-white hover:text-navy-midnight"><Eye className="h-4 w-4" /></Link>
          <button type="button" onClick={() => openEdit(p)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft hover:text-violet-royal"><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={() => setDeleteTarget(p)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Delivery"
        title="Project Management"
        subtitle="Track milestones, budgets, team assignments, and delivery progress."
        actions={
          <button type="button" onClick={openAdd} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
            <Plus className="h-4 w-4" /> Create Project
          </button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchBar value={search} onChange={setSearch} placeholder="Search projects, clients, or managers..." className="sm:max-w-sm" />
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <FilterDropdown value={statusFilter} onChange={setStatusFilter} options={['All', ...PROJECT_STATUSES]} label="Status" />
            <div className="inline-flex rounded-xl border border-border-light bg-soft-white p-1">
              <button type="button" onClick={() => setView('grid')} aria-label="Grid view" className={`flex h-8 w-8 items-center justify-center rounded-lg ${view === 'grid' ? 'bg-white text-navy-midnight shadow-xs' : 'text-slate-muted'}`}>
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setView('table')} aria-label="Table view" className={`flex h-8 w-8 items-center justify-center rounded-lg ${view === 'table' ? 'bg-white text-navy-midnight shadow-xs' : 'text-slate-muted'}`}>
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {view === 'table' ? (
          <DataTable
            columns={columns}
            rows={filtered}
            emptyTitle="No projects match"
            renderMobileCard={(p) => (
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/projects/${p.id}`} className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-midnight">{p.name}</p>
                    <p className="text-xs text-slate-muted">{p.client}</p>
                  </Link>
                  <StatusBadge label={p.status} />
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${progressBarColor(p.status)}`} style={{ width: `${p.progress}%` }} />
                  </div>
                  <span className="tabular-nums text-xs font-semibold">{p.progress}%</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-muted">
                  <span>{formatCurrency(p.budget, settings.currency)}</span>
                  <span>Due {formatShortDate(p.dueDate)}</span>
                </div>
              </div>
            )}
          />
        ) : null}
      </Card>

      {view === 'grid' ? (
        filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => (
              <Card key={p.id} className="flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
                <CardBody className="flex flex-1 flex-col gap-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-muted">{p.id}</p>
                      <Link to={`/projects/${p.id}`} className="truncate text-base font-bold text-navy-midnight hover:text-violet-royal">
                        {p.name}
                      </Link>
                      <p className="truncate text-xs text-slate-muted">{p.client}</p>
                    </div>
                    <StatusBadge label={p.status} />
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-muted">{p.description}</p>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-muted">Progress</span>
                      <span className="tabular-nums font-bold text-navy-midnight">{p.progress}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full transition-all duration-300 ${progressBarColor(p.status)}`} style={{ width: `${p.progress}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-soft-white p-3 text-xs">
                    <div>
                      <p className="text-slate-muted">Budget</p>
                      <p className="tabular-nums font-semibold text-navy-midnight">{formatCurrency(p.budget, settings.currency)}</p>
                    </div>
                    <div>
                      <p className="text-slate-muted">Due Date</p>
                      <p className="font-semibold text-navy-midnight">{formatShortDate(p.dueDate)}</p>
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-border-light pt-3">
                    <div className="flex -space-x-2">
                      {(p.teamMembers || []).slice(0, 4).map((empId) => {
                        const emp = employees.find((e) => e.id === empId)
                        return (
                          <span
                            key={empId}
                            title={emp?.name || empId}
                            className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-navy-deep text-[10px] font-bold text-teal-accent"
                          >
                            {getInitials(emp?.name || empId)}
                          </span>
                        )
                      })}
                      {(p.teamMembers || []).length > 4 ? (
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-[10px] font-bold text-slate-700">
                          +{p.teamMembers.length - 4}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-1">
                      <Link to={`/projects/${p.id}`} className="rounded-lg p-1.5 text-slate-muted hover:bg-soft-white hover:text-navy-midnight"><Eye className="h-4 w-4" /></Link>
                      <button type="button" onClick={() => openEdit(p)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft hover:text-violet-royal"><Pencil className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setDeleteTarget(p)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        ) : (
          <Card><EmptyState title="No projects match" /></Card>
        )
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Project'}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark hover:bg-soft-white">Cancel</button>
            <button type="submit" form="project-form" className="min-h-10 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
              {editing ? 'Save Changes' : 'Create Project'}
            </button>
          </>
        }
      >
        <form id="project-form" onSubmit={handleSave} className="space-y-4">
          <FormInput label="Project Name" name="name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} />
          <FormInput label="Description" name="description" multiline rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectInput
              label="Client / Customer"
              name="customerId"
              value={form.customerId}
              onChange={(e) => setForm((f) => ({ ...f, customerId: e.target.value }))}
              options={customers.map((c) => ({ value: c.id, label: c.companyName }))}
              placeholder="Select customer"
            />
            <SelectInput
              label="Project Manager"
              name="manager"
              value={form.manager}
              onChange={(e) => setForm((f) => ({ ...f, manager: e.target.value }))}
              options={employees.map((e) => e.name)}
            />
            <SelectInput
              label="Department"
              name="department"
              value={form.department}
              onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              options={departments.map((d) => d.name)}
            />
            <SelectInput
              label="Status"
              name="status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              options={PROJECT_STATUSES}
            />
            <FormInput label="Start Date" name="startDate" type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
            <FormInput label="Due Date" name="dueDate" type="date" required value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} error={errors.dueDate} />
            <FormInput label={`Budget (${settings.currency})`} name="budget" type="number" min="0" value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))} />
            <FormInput label="Progress (%)" name="progress" type="number" min="0" max="100" value={form.progress} onChange={(e) => setForm((f) => ({ ...f, progress: e.target.value }))} />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-navy-midnight">Assign Team Members</p>
            <div className="flex flex-wrap gap-2">
              {employees.slice(0, 10).map((emp) => {
                const selected = form.teamMembers.includes(emp.id)
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => toggleTeamMember(emp.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-violet-royal bg-violet-soft text-violet-royal'
                        : 'border-border-light bg-white text-slate-muted hover:bg-soft-white'
                    }`}
                  >
                    {emp.name}
                  </button>
                )
              })}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete project?"
        message={`Delete "${deleteTarget?.name}" permanently from local demo data?`}
        confirmLabel="Delete Project"
        onConfirm={() => {
          deleteProject(deleteTarget.id, deleteTarget.name, currentUser)
          toast.info(`Deleted "${deleteTarget.name}".`)
        }}
      />
    </div>
  )
}
