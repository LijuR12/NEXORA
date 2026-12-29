import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, MapPin, Phone, Save } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { FormInput } from '../../components/forms/FormInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { formatCurrency } from '../../utils/formatters'

export function CustomerDetailPage() {
  const { id } = useParams()
  const { currentUser } = useApp()
  const { customers, projects, invoices, settings, updateCustomer } = useData()
  const toast = useToast()
  const customer = customers.find((c) => c.id === id)
  const [notes, setNotes] = useState(customer?.notes || '')

  if (!customer) {
    return (
      <Card>
        <EmptyState
          title="Customer not found"
          action={<Link to="/customers" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Back to CRM</Link>}
        />
      </Card>
    )
  }

  const relatedProjects = projects.filter((p) => p.customerId === customer.id)
  const relatedInvoices = invoices.filter((i) => i.customerId === customer.id)

  const saveNotes = () => {
    updateCustomer(customer.id, { companyName: customer.companyName, notes }, currentUser)
    toast.success('Customer notes saved.')
  }

  return (
    <div className="space-y-6">
      <Link to="/customers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-navy-midnight">
        <ArrowLeft className="h-4 w-4" /> Back to Customers
      </Link>

      <Card>
        <CardBody className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-navy-midnight sm:text-2xl">{customer.companyName}</h2>
            <StatusBadge label={customer.status} />
          </div>
          <p className="text-sm font-medium text-slate-muted">Contact: {customer.contactPerson} · {customer.industry || 'Enterprise'}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-dark">
            <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-violet-royal" />{customer.email}</span>
            <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-violet-royal" />{customer.phone || '—'}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-violet-royal" />{customer.address || '—'}</span>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Related Projects" subtitle={`${relatedProjects.length} account project(s)`} />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {relatedProjects.length > 0 ? relatedProjects.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-soft-white sm:px-6">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-midnight">{p.name}</p>
                  <p className="text-xs text-slate-muted">{formatCurrency(p.budget, settings.currency)} · {p.progress}%</p>
                </div>
                <StatusBadge label={p.status} />
              </Link>
            )) : <p className="px-6 py-8 text-center text-sm text-slate-muted">No related projects.</p>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Invoices" subtitle={`${relatedInvoices.length} invoice(s)`} />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {relatedInvoices.length > 0 ? relatedInvoices.map((inv) => (
              <Link key={inv.id} to={`/finance/${inv.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-soft-white sm:px-6">
                <div>
                  <p className="text-sm font-semibold text-navy-midnight">{inv.invoiceNumber}</p>
                  <p className="tabular-nums text-xs text-slate-muted">{formatCurrency(inv.grandTotal, inv.currency)}</p>
                </div>
                <StatusBadge label={inv.status} />
              </Link>
            )) : <p className="px-6 py-8 text-center text-sm text-slate-muted">No invoices issued yet.</p>}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Customer Notes" subtitle="Internal account history & follow-ups" />
        <CardBody className="space-y-3">
          <FormInput name="notes" multiline rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add meeting notes, preferences, renewal updates..." />
          <button type="button" onClick={saveNotes} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
            <Save className="h-4 w-4" /> Save Notes
          </button>
        </CardBody>
      </Card>
    </div>
  )
}
