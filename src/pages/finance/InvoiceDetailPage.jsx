import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Printer } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { formatCurrency, formatShortDate } from '../../utils/formatters'

export function InvoiceDetailPage() {
  const { id } = useParams()
  const { currentUser } = useApp()
  const { invoices, customers, settings, toggleInvoiceStatus } = useData()
  const toast = useToast()

  const invoice = invoices.find((i) => i.id === id)
  if (!invoice) {
    return (
      <Card>
        <EmptyState
          title="Invoice not found"
          action={<Link to="/finance" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Back to Finance</Link>}
        />
      </Card>
    )
  }

  const customer = customers.find((c) => c.id === invoice.customerId)

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link to="/finance" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-navy-midnight">
          <ArrowLeft className="h-4 w-4" /> Back to Finance
        </Link>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const next = invoice.status === 'Paid' ? 'Unpaid' : 'Paid'
              toggleInvoiceStatus(invoice.id, next, currentUser)
              toast.success(`Invoice marked as ${next}.`)
            }}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-light bg-white px-4 text-sm font-semibold text-navy-midnight hover:bg-soft-white"
          >
            <CheckCircle2 className="h-4 w-4 text-teal-accent" />
            {invoice.status === 'Paid' ? 'Mark as Unpaid' : 'Mark as Paid'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep"
          >
            <Printer className="h-4 w-4" /> Print Invoice
          </button>
        </div>
      </div>

      {/* Printable Invoice Preview */}
      <Card className="print-card">
        <CardBody className="space-y-8 p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 border-b border-border-light pb-6 sm:flex-row">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-navy-midnight">{settings.companyName}</h2>
              <p className="mt-1 text-xs text-slate-muted">{settings.companyAddress}</p>
              <p className="text-xs text-slate-muted">{settings.companyEmail} · {settings.companyPhone}</p>
              <p className="mt-1 text-xs font-medium text-slate-dark">TRN: {settings.taxNumber}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-royal">TAX INVOICE</p>
              <p className="mt-1 text-2xl font-bold text-navy-midnight">{invoice.invoiceNumber}</p>
              <div className="mt-2"><StatusBadge label={invoice.status} /></div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">Bill To</p>
              <p className="mt-1 text-sm font-bold text-navy-midnight">{invoice.customerName}</p>
              {customer ? (
                <>
                  <p className="text-xs text-slate-muted">{customer.contactPerson}</p>
                  <p className="text-xs text-slate-muted">{customer.address}</p>
                  <p className="text-xs text-slate-muted">{customer.email}</p>
                </>
              ) : null}
            </div>
            <div className="space-y-1 text-xs sm:text-right">
              <div><span className="text-slate-muted">Issue Date: </span><span className="font-semibold text-navy-midnight">{formatShortDate(invoice.issueDate)}</span></div>
              <div><span className="text-slate-muted">Due Date: </span><span className="font-semibold text-navy-midnight">{formatShortDate(invoice.dueDate)}</span></div>
              <div><span className="text-slate-muted">Currency: </span><span className="font-semibold text-navy-midnight">{invoice.currency}</span></div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-border-light bg-soft-white text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3 text-right">Unit Price</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border-light">
                  <td className="px-4 py-4 font-medium text-navy-midnight">{invoice.description}</td>
                  <td className="tabular-nums px-4 py-4 text-right">{invoice.quantity}</td>
                  <td className="tabular-nums px-4 py-4 text-right">{formatCurrency(invoice.unitPrice, invoice.currency)}</td>
                  <td className="tabular-nums px-4 py-4 text-right font-semibold">{formatCurrency(invoice.subtotal, invoice.currency)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="ml-auto w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-slate-muted"><span>Subtotal</span><span className="tabular-nums">{formatCurrency(invoice.subtotal, invoice.currency)}</span></div>
            <div className="flex justify-between text-slate-muted"><span>VAT ({invoice.taxRate}%)</span><span className="tabular-nums">{formatCurrency(invoice.taxAmount, invoice.currency)}</span></div>
            <div className="flex justify-between text-slate-muted"><span>Discount</span><span className="tabular-nums">− {formatCurrency(invoice.discount, invoice.currency)}</span></div>
            <div className="flex justify-between border-t border-border-light pt-3 text-base font-bold text-navy-midnight">
              <span>Grand Total</span>
              <span className="tabular-nums text-violet-royal">{formatCurrency(invoice.grandTotal, invoice.currency)}</span>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card className="no-print">
        <CardHeader title="Payment History" subtitle="Recorded settlements for this invoice" />
        <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
          {(invoice.payments || []).length > 0 ? invoice.payments.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs sm:px-6">
              <div>
                <p className="font-semibold text-navy-midnight">{p.method} · {p.reference}</p>
                <p className="text-slate-muted">{formatShortDate(p.date)}</p>
              </div>
              <span className="tabular-nums font-bold text-teal-700">{formatCurrency(p.amount, invoice.currency)}</span>
            </div>
          )) : <p className="px-6 py-6 text-center text-xs text-slate-muted">No payments recorded yet.</p>}
        </CardBody>
      </Card>
    </div>
  )
}
