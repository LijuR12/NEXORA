import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react'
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
import { formatCurrency, formatShortDate } from '../../utils/formatters'
import { calculateInvoiceTotals } from '../../utils/invoiceMath'

const EMPTY_INVOICE = {
  invoiceNumber: '',
  customerId: '',
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  description: '',
  quantity: 1,
  unitPrice: 10000,
  taxRate: 5,
  discount: 0,
  currency: 'AED',
  status: 'Unpaid',
}

export function FinancePage() {
  const { currentUser } = useApp()
  const { invoices, customers, settings, addInvoice, updateInvoice, toggleInvoiceStatus, deleteInvoice } = useData()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_INVOICE)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const defaultCurrency = settings.currency || 'AED'

  const summary = useMemo(() => {
    const totalRevenue = invoices.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0)
    const paid = invoices.filter((i) => i.status === 'Paid')
    const unpaid = invoices.filter((i) => i.status === 'Unpaid')
    const overdue = invoices.filter((i) => i.status === 'Overdue')
    return {
      totalRevenue,
      paidSum: paid.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0),
      paidCount: paid.length,
      unpaidSum: unpaid.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0),
      unpaidCount: unpaid.length,
      overdueSum: overdue.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0),
      overdueCount: overdue.length,
    }
  }, [invoices])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return invoices.filter((inv) => {
      const matchSearch =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q)
      const matchStatus = statusFilter === 'All' || inv.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [invoices, search, statusFilter])

  const liveTotals = calculateInvoiceTotals(form)

  const openAdd = () => {
    setEditing(null)
    setForm({
      ...EMPTY_INVOICE,
      currency: defaultCurrency,
      customerId: customers[0]?.id || '',
      invoiceNumber: `INV-2026-${Math.floor(150 + Math.random() * 800)}`,
    })
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (inv) => {
    setEditing(inv)
    setForm({
      invoiceNumber: inv.invoiceNumber,
      customerId: inv.customerId,
      issueDate: inv.issueDate,
      dueDate: inv.dueDate,
      description: inv.description,
      quantity: inv.quantity,
      unitPrice: inv.unitPrice,
      taxRate: inv.taxRate,
      discount: inv.discount,
      currency: inv.currency || defaultCurrency,
      status: inv.status,
    })
    setErrors({})
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.customerId) nextErrors.customerId = 'Select a customer.'
    if (!form.description.trim()) nextErrors.description = 'Service description is required.'
    if ((Number(form.quantity) || 0) <= 0) nextErrors.quantity = 'Must be > 0.'
    if ((Number(form.unitPrice) || 0) <= 0) nextErrors.unitPrice = 'Must be > 0.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    const customer = customers.find((c) => c.id === form.customerId)
    const payload = {
      ...form,
      customerName: customer?.companyName || 'Customer',
    }
    if (editing) {
      updateInvoice(editing.id, payload, currentUser)
      toast.success(`Updated invoice ${editing.invoiceNumber}.`)
    } else {
      addInvoice(payload, currentUser)
      toast.success(`Created invoice ${payload.invoiceNumber}.`)
    }
    setModalOpen(false)
  }

  const columns = [
    {
      key: 'invoiceNumber',
      header: 'Invoice',
      render: (inv) => (
        <Link to={`/finance/${inv.id}`} className="group block min-w-0">
          <p className="font-semibold text-navy-midnight group-hover:text-violet-royal">{inv.invoiceNumber}</p>
          <p className="truncate text-xs text-slate-muted">{inv.customerName}</p>
        </Link>
      ),
    },
    { key: 'description', header: 'Service', render: (inv) => <span className="line-clamp-1 max-w-xs text-xs text-slate-dark">{inv.description}</span> },
    { key: 'grandTotal', header: 'Total', render: (inv) => <span className="tabular-nums whitespace-nowrap font-semibold text-navy-midnight">{formatCurrency(inv.grandTotal, inv.currency)}</span> },
    { key: 'dueDate', header: 'Due Date', render: (inv) => <span className="whitespace-nowrap text-xs text-slate-muted">{formatShortDate(inv.dueDate)}</span> },
    { key: 'status', header: 'Status', render: (inv) => <StatusBadge label={inv.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (inv) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              const next = inv.status === 'Paid' ? 'Unpaid' : 'Paid'
              toggleInvoiceStatus(inv.id, next, currentUser)
              toast.success(`${inv.invoiceNumber} marked as ${next}.`)
            }}
            className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
              inv.status === 'Paid'
                ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                : 'bg-teal-soft text-teal-800 hover:bg-teal-100'
            }`}
          >
            {inv.status === 'Paid' ? 'Mark Unpaid' : 'Mark Paid'}
          </button>
          <Link to={`/finance/${inv.id}`} title="View / Print" className="rounded-lg p-1.5 text-slate-muted hover:bg-soft-white hover:text-navy-midnight"><Eye className="h-4 w-4" /></Link>
          <button type="button" onClick={() => openEdit(inv)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft hover:text-violet-royal"><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={() => setDeleteTarget(inv)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Billing & Revenue"
        title="Finance & Invoices"
        subtitle={`Create invoices, auto-calculate totals & VAT (${defaultCurrency}), and print statements.`}
        actions={
          <button type="button" onClick={openAdd} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
            <Plus className="h-4 w-4" /> Create Invoice
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Billed" value={formatCurrency(summary.totalRevenue, defaultCurrency)} helperText={`${invoices.length} invoices`} icon={Wallet} tone="navy" />
        <StatCard label="Paid Invoices" value={formatCurrency(summary.paidSum, defaultCurrency)} helperText={`${summary.paidCount} settled`} icon={CheckCircle2} tone="teal" />
        <StatCard label="Unpaid Invoices" value={formatCurrency(summary.unpaidSum, defaultCurrency)} helperText={`${summary.unpaidCount} pending`} icon={Clock} tone="amber" />
        <StatCard label="Overdue Invoices" value={formatCurrency(summary.overdueSum, defaultCurrency)} helperText={`${summary.overdueCount} past due`} icon={AlertTriangle} tone="violet" />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border-light p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchBar value={search} onChange={setSearch} placeholder="Search invoice #, customer, or service..." className="sm:max-w-sm" />
          <FilterDropdown value={statusFilter} onChange={setStatusFilter} options={['All', 'Paid', 'Unpaid', 'Overdue']} label="Status" className="sm:ml-auto" />
        </div>

        <DataTable
          columns={columns}
          rows={filtered}
          emptyTitle="No invoices match"
          renderMobileCard={(inv) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/finance/${inv.id}`} className="min-w-0">
                  <p className="text-sm font-semibold text-navy-midnight">{inv.invoiceNumber}</p>
                  <p className="truncate text-xs text-slate-muted">{inv.customerName}</p>
                </Link>
                <StatusBadge label={inv.status} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="tabular-nums font-bold text-navy-midnight">{formatCurrency(inv.grandTotal, inv.currency)}</span>
                <span className="text-slate-muted">Due {formatShortDate(inv.dueDate)}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = inv.status === 'Paid' ? 'Unpaid' : 'Paid'
                    toggleInvoiceStatus(inv.id, next, currentUser)
                    toast.success(`${inv.invoiceNumber} marked as ${next}.`)
                  }}
                  className="rounded-lg bg-soft-white px-2.5 py-1 text-xs font-semibold text-navy-deep ring-1 ring-border-light"
                >
                  {inv.status === 'Paid' ? 'Mark Unpaid' : 'Mark Paid'}
                </button>
                <div className="flex items-center gap-1">
                  <Link to={`/finance/${inv.id}`} className="rounded-lg p-1.5 text-slate-muted hover:bg-soft-white"><Eye className="h-3.5 w-3.5" /></Link>
                  <button type="button" onClick={() => openEdit(inv)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setDeleteTarget(inv)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          )}
        />
      </Card>

      {/* Create / Edit Invoice Modal with live calculation */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.invoiceNumber}` : 'Create Invoice'}
        subtitle="Totals calculate automatically using Quantity × Unit Price + Tax - Discount."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark hover:bg-soft-white">Cancel</button>
            <button type="submit" form="invoice-form" className="min-h-10 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">{editing ? 'Save Invoice' : 'Issue Invoice'}</button>
          </>
        }
      >
        <form id="invoice-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput label="Invoice Number" name="invoiceNumber" required value={form.invoiceNumber} onChange={(e) => setForm((f) => ({ ...f, invoiceNumber: e.target.value }))} />
            <SelectInput label="Customer" name="customerId" required value={form.customerId} onChange={(e) => setForm((f) => ({ ...f, customerId: e.target.value }))} options={customers.map((c) => ({ value: c.id, label: c.companyName }))} error={errors.customerId} placeholder="Select customer" />
            <FormInput label="Invoice Date" name="issueDate" type="date" value={form.issueDate} onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))} />
            <FormInput label="Due Date" name="dueDate" type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} />
          </div>

          <FormInput label="Service Description" name="description" required value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} error={errors.description} placeholder="e.g., Cloud ERP Implementation Milestone" />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <FormInput label="Quantity" name="quantity" type="number" min="1" value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))} error={errors.quantity} />
            <FormInput label="Unit Price" name="unitPrice" type="number" min="0" value={form.unitPrice} onChange={(e) => setForm((f) => ({ ...f, unitPrice: e.target.value }))} error={errors.unitPrice} />
            <FormInput label="Tax Rate (%)" name="taxRate" type="number" min="0" max="100" value={form.taxRate} onChange={(e) => setForm((f) => ({ ...f, taxRate: e.target.value }))} />
            <FormInput label="Discount" name="discount" type="number" min="0" value={form.discount} onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectInput label="Currency" name="currency" value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))} options={['AED', 'USD', 'EUR', 'GBP']} />
            <SelectInput label="Payment Status" name="status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={['Unpaid', 'Paid', 'Overdue']} />
          </div>

          {/* Live Calculation Summary */}
          <div className="rounded-xl border border-border-light bg-soft-white p-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between"><span className="text-slate-muted">Subtotal</span><span className="tabular-nums font-medium">{formatCurrency(liveTotals.subtotal, form.currency)}</span></div>
              <div className="flex justify-between"><span className="text-slate-muted">Tax ({liveTotals.taxRate}%)</span><span className="tabular-nums font-medium">{formatCurrency(liveTotals.taxAmount, form.currency)}</span></div>
              <div className="flex justify-between"><span className="text-slate-muted">Discount</span><span className="tabular-nums font-medium">− {formatCurrency(liveTotals.discount, form.currency)}</span></div>
              <div className="flex justify-between border-t border-border-light pt-2 text-sm font-bold text-navy-midnight">
                <span>Grand Total</span>
                <span className="tabular-nums text-violet-royal">{formatCurrency(liveTotals.grandTotal, form.currency)}</span>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete invoice?"
        message={`Delete invoice ${deleteTarget?.invoiceNumber}?`}
        confirmLabel="Delete Invoice"
        onConfirm={() => {
          deleteInvoice(deleteTarget.id, currentUser)
          toast.info(`Deleted ${deleteTarget.invoiceNumber}.`)
        }}
      />
    </div>
  )
}
