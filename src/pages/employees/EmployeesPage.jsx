import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Plus, Trash2, UserCheck, UserMinus, Users } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DataTable } from '../../components/common/DataTable'
import { FilterDropdown } from '../../components/common/FilterDropdown'
import { Modal } from '../../components/common/Modal'
import { PageHeader } from '../../components/common/PageHeader'
import { Pagination } from '../../components/common/Pagination'
import { SearchBar } from '../../components/common/SearchBar'
import { StatCard } from '../../components/common/StatCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { FormInput } from '../../components/forms/FormInput'
import { SelectInput } from '../../components/forms/SelectInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { formatShortDate, getInitials } from '../../utils/formatters'

const EMPTY_FORM = {
  id: '',
  name: '',
  email: '',
  phone: '',
  department: '',
  jobTitle: '',
  joiningDate: new Date().toISOString().slice(0, 10),
  status: 'Active',
  location: 'Dubai, UAE',
}

const PAGE_SIZE = 7

export function EmployeesPage() {
  const { currentUser } = useApp()
  const { employees, departments, addEmployee, updateEmployee, deleteEmployee } = useData()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return employees.filter((emp) => {
      const matchSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.id.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.jobTitle.toLowerCase().includes(q)
      const matchDept = deptFilter === 'All' || emp.department === deptFilter
      const matchStatus = statusFilter === 'All' || emp.status === statusFilter
      return matchSearch && matchDept && matchStatus
    })
  }, [employees, search, deptFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagedRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const activeCount = employees.filter((e) => e.status === 'Active').length
  const leaveCount = employees.filter((e) => e.status === 'On Leave').length

  const openAdd = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, department: departments[0]?.name || 'Engineering' })
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (emp) => {
    setEditing(emp)
    setForm({ ...emp })
    setErrors({})
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Name is required.'
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'Valid email is required.'
    if (!form.jobTitle.trim()) nextErrors.jobTitle = 'Job title is required.'
    if (!form.department) nextErrors.department = 'Department is required.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    if (editing) {
      updateEmployee(editing.id, form, currentUser)
      toast.success(`Updated ${form.name}.`)
    } else {
      addEmployee(form, currentUser)
      toast.success(`Added ${form.name} to directory.`)
    }
    setModalOpen(false)
  }

  const columns = [
    {
      key: 'name',
      header: 'Employee',
      render: (emp) => (
        <Link to={`/employees/${emp.id}`} className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-midnight text-xs font-bold text-teal-accent">
            {getInitials(emp.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-navy-midnight group-hover:text-violet-royal">
              {emp.name}
            </p>
            <p className="truncate text-xs text-slate-muted">
              {emp.id} · {emp.email}
            </p>
          </div>
        </Link>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (emp) => (
        <div>
          <p className="font-medium text-slate-dark">{emp.department}</p>
          <p className="text-xs text-slate-muted">{emp.jobTitle}</p>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone', render: (emp) => <span className="whitespace-nowrap text-xs text-slate-dark">{emp.phone || '—'}</span> },
    { key: 'joiningDate', header: 'Joined', render: (emp) => <span className="whitespace-nowrap text-xs text-slate-muted">{formatShortDate(emp.joiningDate)}</span> },
    { key: 'status', header: 'Status', render: (emp) => <StatusBadge label={emp.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (emp) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/employees/${emp.id}`}
            title="View details"
            aria-label={`View ${emp.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-muted hover:bg-soft-white hover:text-navy-midnight"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => openEdit(emp)}
            title="Edit employee"
            aria-label={`Edit ${emp.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-muted hover:bg-violet-soft hover:text-violet-royal"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(emp)}
            title="Delete employee"
            aria-label={`Delete ${emp.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-muted hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workforce"
        title="Employee Management"
        subtitle="Directory, onboarding profiles, roles, and employment status."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-deep"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Employees" value={employees.length} icon={Users} tone="navy" />
        <StatCard label="Active Staff" value={activeCount} icon={UserCheck} tone="teal" />
        <StatCard label="On Leave" value={leaveCount} icon={UserMinus} tone="amber" />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border-light p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchBar
            value={search}
            onChange={(val) => { setSearch(val); setPage(1) }}
            placeholder="Search by name, ID, email, or title..."
            className="sm:max-w-sm"
          />
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <FilterDropdown
              label="Filter by department"
              value={deptFilter}
              onChange={(val) => { setDeptFilter(val); setPage(1) }}
              options={['All', ...departments.map((d) => d.name)]}
            />
            <FilterDropdown
              label="Filter by status"
              value={statusFilter}
              onChange={(val) => { setStatusFilter(val); setPage(1) }}
              options={['All', 'Active', 'On Leave', 'Inactive']}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={pagedRows}
          emptyTitle="No employees match"
          emptyDescription="Adjust your search or filters, or add a new employee."
          renderMobileCard={(emp) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/employees/${emp.id}`} className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-midnight text-xs font-bold text-teal-accent">
                    {getInitials(emp.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-midnight">{emp.name}</p>
                    <p className="truncate text-xs text-slate-muted">{emp.jobTitle} · {emp.department}</p>
                  </div>
                </Link>
                <StatusBadge label={emp.status} />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-muted">
                <span>{emp.id} · {emp.phone}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openEdit(emp)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft hover:text-violet-royal">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(emp)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add New Employee'}
        subtitle="Changes are saved immediately to localStorage."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark hover:bg-soft-white">
              Cancel
            </button>
            <button type="submit" form="employee-form" className="min-h-10 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
              {editing ? 'Save Changes' : 'Create Employee'}
            </button>
          </>
        }
      >
        <form id="employee-form" onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            label="Full Name"
            name="name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={errors.name}
            placeholder="e.g., Karim Mansour"
          />
          <FormInput
            label="Email Address"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={errors.email}
            placeholder="name@nexora.ae"
          />
          <FormInput
            label="Phone Number"
            name="phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="+971 50 000 0000"
          />
          <FormInput
            label="Job Title"
            name="jobTitle"
            required
            value={form.jobTitle}
            onChange={(e) => setForm((f) => ({ ...f, jobTitle: e.target.value }))}
            error={errors.jobTitle}
            placeholder="e.g., Java Developer"
          />
          <SelectInput
            label="Department"
            name="department"
            required
            value={form.department}
            onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
            options={departments.map((d) => d.name)}
            error={errors.department}
          />
          <SelectInput
            label="Employment Status"
            name="status"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            options={['Active', 'On Leave', 'Inactive']}
          />
          <FormInput
            label="Joining Date"
            name="joiningDate"
            type="date"
            value={form.joiningDate}
            onChange={(e) => setForm((f) => ({ ...f, joiningDate: e.target.value }))}
          />
          <FormInput
            label="Location"
            name="location"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            placeholder="Dubai, UAE"
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete employee?"
        message={`Are you sure you want to remove ${deleteTarget?.name} from the employee directory?`}
        confirmLabel="Delete Employee"
        onConfirm={() => {
          deleteEmployee(deleteTarget.id, deleteTarget.name, currentUser)
          toast.info(`Removed ${deleteTarget.name}.`)
        }}
      />
    </div>
  )
}
