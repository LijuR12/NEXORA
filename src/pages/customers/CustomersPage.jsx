import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Handshake, Pencil, Plus, Trash2 } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DataTable } from '../../components/common/DataTable'
import { FilterDropdown } from '../../components/common/FilterDropdown'
import { Modal } from '../../components/common/Modal'
import { PageHeader } from '../../components/common/PageHeader'
import { SearchBar } from '../../components/common/SearchBar'
import { StatCard } from '../../components/common/StatCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { FormInput } from '../../components/forms/FormInput'
import { SelectInput } from '../../components/forms/SelectInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'

const EMPTY_CUSTOMER = {
  companyName: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  industry: '',
  status: 'Active',
  notes: '',
}

export function CustomersPage() {
  const { currentUser } = useApp()
  const { customers, projects, addCustomer, updateCustomer, deleteCustomer } = useData()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_CUSTOMER)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return customers.filter((c) => {
      const matchSearch =
        !q ||
        c.companyName.toLowerCase().includes(q) ||
        c.contactPerson.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      const matchStatus = statusFilter === 'All' || c.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [customers, search, statusFilter])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_CUSTOMER)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (c) => {
    setEditing(c)
    setForm({ ...c })
    setErrors({})
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.'
    if (!form.contactPerson.trim()) nextErrors.contactPerson = 'Contact person is required.'
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'Valid email is required.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    if (editing) {
      updateCustomer(editing.id, form, currentUser)
      toast.success(`Updated ${form.companyName}.`)
    } else {
      addCustomer(form, currentUser)
      toast.success(`Added ${form.companyName}.`)
    }
    setModalOpen(false)
  }

  const columns = [
    {
      key: 'companyName',
      header: 'Customer',
      render: (c) => (
        <Link to={`/customers/${c.id}`} className="group block min-w-0">
          <p className="truncate font-semibold text-navy-midnight group-hover:text-violet-royal">{c.companyName}</p>
          <p className="truncate text-xs text-slate-muted">{c.id} · {c.industry || 'Enterprise'}</p>
        </Link>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (c) => (
        <div>
          <p className="text-xs font-medium text-slate-dark">{c.contactPerson}</p>
          <p className="text-xs text-slate-muted">{c.email}</p>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone', render: (c) => <span className="whitespace-nowrap text-xs text-slate-dark">{c.phone || '—'}</span> },
    {
      key: 'projects',
      header: 'Projects',
      render: (c) => (
        <span className="tabular-nums text-xs font-semibold text-navy-midnight">
          {projects.filter((p) => p.customerId === c.id).length}
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge label={c.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <div className="flex justify-end gap-1">
          <Link to={`/customers/${c.id}`} className="rounded-lg p-1.5 text-slate-muted hover:bg-soft-white hover:text-navy-midnight"><Eye className="h-4 w-4" /></Link>
          <button type="button" onClick={() => openEdit(c)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft hover:text-violet-royal"><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={() => setDeleteTarget(c)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CRM"
        title="Customer Management"
        subtitle="Manage enterprise accounts, contacts, notes, and linked projects."
        actions={
          <button type="button" onClick={openAdd} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
            <Plus className="h-4 w-4" /> Add Customer
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Accounts" value={customers.length} icon={Handshake} tone="navy" />
        <StatCard label="Active Clients" value={customers.filter((c) => c.status === 'Active').length} icon={Handshake} tone="teal" />
        <StatCard label="At Risk / Prospects" value={customers.filter((c) => c.status === 'At Risk' || c.status === 'Prospect').length} icon={Handshake} tone="amber" />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border-light p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchBar value={search} onChange={setSearch} placeholder="Search company, contact, or email..." className="sm:max-w-sm" />
          <FilterDropdown value={statusFilter} onChange={setStatusFilter} options={['All', 'Active', 'Prospect', 'At Risk', 'Inactive']} label="Status" className="sm:ml-auto" />
        </div>

        <DataTable
          columns={columns}
          rows={filtered}
          emptyTitle="No customers match"
          renderMobileCard={(c) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/customers/${c.id}`} className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-midnight">{c.companyName}</p>
                  <p className="text-xs text-slate-muted">{c.contactPerson}</p>
                </Link>
                <StatusBadge label={c.status} />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-muted">
                <span className="truncate">{c.email}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openEdit(c)} className="rounded-lg p-1.5 hover:bg-violet-soft"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setDeleteTarget(c)} className="rounded-lg p-1.5 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          )}
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.companyName}` : 'Add Customer'}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark hover:bg-soft-white">Cancel</button>
            <button type="submit" form="customer-form" className="min-h-10 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">{editing ? 'Save Changes' : 'Add Customer'}</button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput label="Company Name" name="companyName" required value={form.companyName} onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))} error={errors.companyName} />
          <FormInput label="Contact Person" name="contactPerson" required value={form.contactPerson} onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))} error={errors.contactPerson} />
          <FormInput label="Email" name="email" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} error={errors.email} />
          <FormInput label="Phone" name="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <FormInput label="Industry" name="industry" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))} />
          <SelectInput label="Status" name="status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={['Active', 'Prospect', 'At Risk', 'Inactive']} />
          <FormInput label="Address" name="address" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="sm:col-span-2" />
          <FormInput label="Account Notes" name="notes" multiline rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className="sm:col-span-2" />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete customer?"
        message={`Remove ${deleteTarget?.companyName} from CRM records?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCustomer(deleteTarget.id, deleteTarget.companyName, currentUser)
          toast.info(`Deleted ${deleteTarget.companyName}.`)
        }}
      />
    </div>
  )
}
