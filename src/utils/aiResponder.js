import { formatCurrency, isOverdueDate } from './formatters'

/**
 * Simulated frontend AI Business Assistant responder.
 * Reads live data from React state / localStorage — NO external AI API is called.
 */
export function generateSimulatedAiResponse(question, data) {
  const q = question.toLowerCase()
  const { employees = [], projects = [], tasks = [], invoices = [], settings } = data
  const currency = settings?.currency || 'AED'

  if (q.includes('delay') || q.includes('hold') || q.includes('at risk') || q.includes('late')) {
    const delayed = projects.filter(
      (p) => p.status === 'On Hold' || isOverdueDate(p.dueDate, p.status)
    )
    return {
      content:
        delayed.length > 0
          ? `There are currently **${delayed.length} project(s)** delayed or on hold based on your live workspace records.`
          : 'Great news — no active projects are currently marked on hold or past their due date.',
      cards: delayed.slice(0, 4).map((p) => ({
        title: p.name,
        subtitle: `${p.client} · Manager: ${p.manager}`,
        value: `${p.progress}%`,
        badge: p.status,
      })),
    }
  }

  if (q.includes('employee') || q.includes('staff') || q.includes('headcount') || q.includes('team')) {
    const active = employees.filter((e) => e.status === 'Active')
    const onLeave = employees.filter((e) => e.status === 'On Leave')
    const inactive = employees.filter((e) => e.status === 'Inactive')
    return {
      content: `Your directory currently lists **${employees.length} employees**: **${active.length} Active**, **${onLeave.length} On Leave**, and **${inactive.length} Inactive**.`,
      cards: [
        { title: 'Active Employees', subtitle: 'Currently available', value: String(active.length), badge: 'Active' },
        { title: 'On Leave', subtitle: 'Scheduled absence', value: String(onLeave.length), badge: 'On Leave' },
        { title: 'Inactive', subtitle: 'Offboarded / paused', value: String(inactive.length), badge: 'Inactive' },
      ],
    }
  }

  if (q.includes('invoice') || q.includes('overdue') || q.includes('unpaid')) {
    const overdue = invoices.filter(
      (inv) => inv.status === 'Overdue' || (inv.status === 'Unpaid' && isOverdueDate(inv.dueDate, inv.status))
    )
    const unpaid = invoices.filter((inv) => inv.status === 'Unpaid')
    const overdueSum = overdue.reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0)
    return {
      content: `You have **${overdue.length} overdue invoice(s)** totaling **${formatCurrency(overdueSum, currency)}**, plus **${unpaid.length} unpaid invoice(s)** still within due dates.`,
      cards: [...overdue, ...unpaid].slice(0, 4).map((inv) => ({
        title: inv.invoiceNumber,
        subtitle: `${inv.customerName} · Due ${inv.dueDate}`,
        value: formatCurrency(inv.grandTotal, inv.currency || currency),
        badge: inv.status,
      })),
    }
  }

  if (q.includes('task') || q.includes('pending') || q.includes('todo') || q.includes('to do')) {
    const pending = tasks.filter((t) => t.status !== 'Completed')
    const overdueTasks = pending.filter((t) => isOverdueDate(t.dueDate, t.status))
    return {
      content: `There are **${pending.length} pending task(s)** across To Do, In Progress, and Review (**${overdueTasks.length} overdue**).`,
      cards: pending.slice(0, 4).map((t) => ({
        title: t.title,
        subtitle: `Status: ${t.status} · Due ${t.dueDate}`,
        value: t.priority,
        badge: isOverdueDate(t.dueDate, t.status) ? 'Overdue' : t.priority,
      })),
    }
  }

  if (q.includes('revenue') || q.includes('sales') || q.includes('income') || q.includes('earning') || q.includes('month')) {
    const paidTotal = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0)
    const billedTotal = invoices.reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0)
    const outstanding = Math.max(0, billedTotal - paidTotal)
    return {
      content: `Based on live invoices in your workspace, total billed revenue is **${formatCurrency(billedTotal, currency)}**, with **${formatCurrency(paidTotal, currency)} collected** and **${formatCurrency(outstanding, currency)} outstanding**.`,
      cards: [
        { title: 'Total Billed', subtitle: `${invoices.length} invoices`, value: formatCurrency(billedTotal, currency), badge: 'In Progress' },
        { title: 'Collected (Paid)', subtitle: 'Settled revenue', value: formatCurrency(paidTotal, currency), badge: 'Paid' },
        { title: 'Outstanding', subtitle: 'Unpaid + Overdue', value: formatCurrency(outstanding, currency), badge: 'Unpaid' },
      ],
    }
  }

  if (q.includes('completion') || q.includes('near') || q.includes('finish') || q.includes('almost')) {
    const nearDone = projects
      .filter((p) => p.status !== 'Completed' && p.status !== 'Cancelled' && p.progress >= 70)
      .sort((a, b) => b.progress - a.progress)
    return {
      content:
        nearDone.length > 0
          ? `Found **${nearDone.length} project(s)** at 70% or higher progress approaching completion.`
          : 'No in-progress projects are currently above 70% completion.',
      cards: nearDone.slice(0, 4).map((p) => ({
        title: p.name,
        subtitle: `${p.client} · Due ${p.dueDate}`,
        value: `${p.progress}%`,
        badge: p.status,
      })),
    }
  }

  // Helpful fallback summary
  return {
    content: `Here is a quick live summary from your workspace: **${employees.filter((e) => e.status === 'Active').length}** active employees, **${projects.filter((p) => p.status === 'In Progress').length}** active projects, **${tasks.filter((t) => t.status !== 'Completed').length}** open tasks, and **${invoices.filter((i) => i.status === 'Overdue').length}** overdue invoices. Try asking one of the suggested questions for a detailed breakdown!`,
    cards: [],
  }
}

export const SUGGESTED_QUESTIONS = [
  'Which projects are delayed?',
  'How many employees are active?',
  'Which invoices are overdue?',
  'What tasks are pending?',
  "Show this month's revenue.",
  'Which projects are near completion?',
]
