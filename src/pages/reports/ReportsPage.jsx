import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { DataTable } from '../../components/common/DataTable'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { MONTHLY_REVENUE_BASELINE } from '../../data/seedData'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { exportToCsv } from '../../utils/csvExport'
import { formatCompactNumber, formatCurrency } from '../../utils/formatters'

const REPORT_TABS = [
  'Revenue',
  'Invoice',
  'Employee',
  'Department',
  'Project',
  'Task',
  'Customer',
]

const CHART_COLORS = ['#6d5dfb', '#14b8a6', '#172554', '#f59e0b', '#ef4444', '#64748b']

export function ReportsPage() {
  const { employees, departments, projects, tasks, customers, invoices, settings } = useData()
  const toast = useToast()
  const currency = settings.currency || 'AED'

  const [activeTab, setActiveTab] = useState('Revenue')
  const [periodMode, setPeriodMode] = useState('Monthly')

  const revenueSeries = useMemo(() => {
    if (periodMode === 'Yearly') {
      return [
        { period: '2024', revenue: 2840000, collected: 2710000 },
        { period: '2025', revenue: 3690000, collected: 3550000 },
        { period: '2026', revenue: MONTHLY_REVENUE_BASELINE.reduce((s, r) => s + r.revenue, 0), collected: MONTHLY_REVENUE_BASELINE.reduce((s, r) => s + r.collected, 0) },
      ]
    }
    return MONTHLY_REVENUE_BASELINE
  }, [periodMode])

  const reportConfig = useMemo(() => {
    switch (activeTab) {
      case 'Employee': {
        const byDept = departments.map((d) => ({
          name: d.code,
          count: employees.filter((e) => e.department === d.name).length,
        }))
        return {
          kpis: [
            { label: 'Total Employees', value: employees.length },
            { label: 'Active', value: employees.filter((e) => e.status === 'Active').length },
            { label: 'On Leave', value: employees.filter((e) => e.status === 'On Leave').length },
          ],
          chartType: 'bar',
          chartData: byDept,
          dataKey: 'count',
          labelKey: 'name',
          rows: employees,
          columns: [
            { key: 'id', header: 'ID' },
            { key: 'name', header: 'Name' },
            { key: 'department', header: 'Department' },
            { key: 'jobTitle', header: 'Role' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} /> },
          ],
          csvCols: [
            { key: 'id', label: 'ID' },
            { key: 'name', label: 'Name' },
            { key: 'department', label: 'Department' },
            { key: 'jobTitle', label: 'Job Title' },
            { key: 'status', label: 'Status' },
          ],
        }
      }
      case 'Department': {
        const data = departments.map((d) => ({ name: d.code, value: Number(d.budget) || 0, performance: d.performance }))
        return {
          kpis: [
            { label: 'Departments', value: departments.length },
            { label: 'Total Budget', value: formatCurrency(departments.reduce((s, d) => s + (Number(d.budget) || 0), 0), currency) },
            { label: 'Avg Performance', value: `${Math.round(departments.reduce((s, d) => s + (Number(d.performance) || 0), 0) / Math.max(1, departments.length))}%` },
          ],
          chartType: 'bar',
          chartData: data,
          dataKey: 'value',
          labelKey: 'name',
          rows: departments,
          columns: [
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Department' },
            { key: 'managerName', header: 'Manager' },
            { key: 'budget', header: 'Budget', render: (r) => <span className="tabular-nums">{formatCurrency(r.budget, currency)}</span> },
            { key: 'performance', header: 'Score', render: (r) => `${r.performance}%` },
          ],
          csvCols: [
            { key: 'code', label: 'Code' },
            { key: 'name', label: 'Department' },
            { key: 'managerName', label: 'Manager' },
            { key: 'budget', label: 'Budget' },
            { key: 'performance', label: 'Performance' },
          ],
        }
      }
      case 'Project': {
        const statusGroups = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'].map((s) => ({
          name: s,
          value: projects.filter((p) => p.status === s).length,
        })).filter((g) => g.value > 0)
        return {
          kpis: [
            { label: 'Total Projects', value: projects.length },
            { label: 'Completed', value: projects.filter((p) => p.status === 'Completed').length },
            { label: 'Total Budget', value: formatCurrency(projects.reduce((s, p) => s + (Number(p.budget) || 0), 0), currency) },
          ],
          chartType: 'pie',
          chartData: statusGroups,
          dataKey: 'value',
          labelKey: 'name',
          rows: projects,
          columns: [
            { key: 'id', header: 'ID' },
            { key: 'name', header: 'Project' },
            { key: 'client', header: 'Client' },
            { key: 'progress', header: 'Progress', render: (r) => `${r.progress}%` },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} /> },
          ],
          csvCols: [
            { key: 'id', label: 'ID' },
            { key: 'name', label: 'Project' },
            { key: 'client', label: 'Client' },
            { key: 'progress', label: 'Progress' },
            { key: 'budget', label: 'Budget' },
            { key: 'status', label: 'Status' },
          ],
        }
      }
      case 'Task': {
        const taskGroups = ['To Do', 'In Progress', 'Review', 'Completed'].map((s) => ({
          name: s,
          value: tasks.filter((t) => t.status === s).length,
        }))
        return {
          kpis: [
            { label: 'Total Tasks', value: tasks.length },
            { label: 'Completed', value: tasks.filter((t) => t.status === 'Completed').length },
            { label: 'Completion Rate', value: `${Math.round((tasks.filter((t) => t.status === 'Completed').length / Math.max(1, tasks.length)) * 100)}%` },
          ],
          chartType: 'pie',
          chartData: taskGroups,
          dataKey: 'value',
          labelKey: 'name',
          rows: tasks,
          columns: [
            { key: 'id', header: 'ID' },
            { key: 'title', header: 'Task' },
            { key: 'priority', header: 'Priority', render: (r) => <StatusBadge label={r.priority} /> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} /> },
            { key: 'dueDate', header: 'Due Date' },
          ],
          csvCols: [
            { key: 'id', label: 'ID' },
            { key: 'title', label: 'Task' },
            { key: 'priority', label: 'Priority' },
            { key: 'status', label: 'Status' },
            { key: 'dueDate', label: 'Due Date' },
          ],
        }
      }
      case 'Customer': {
        const cGroups = ['Active', 'Prospect', 'At Risk', 'Inactive'].map((s) => ({
          name: s,
          value: customers.filter((c) => c.status === s).length,
        })).filter((g) => g.value > 0)
        return {
          kpis: [
            { label: 'Total Customers', value: customers.length },
            { label: 'Active Clients', value: customers.filter((c) => c.status === 'Active').length },
            { label: 'At Risk', value: customers.filter((c) => c.status === 'At Risk').length },
          ],
          chartType: 'pie',
          chartData: cGroups,
          dataKey: 'value',
          labelKey: 'name',
          rows: customers,
          columns: [
            { key: 'id', header: 'ID' },
            { key: 'companyName', header: 'Company' },
            { key: 'contactPerson', header: 'Contact' },
            { key: 'industry', header: 'Industry' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} /> },
          ],
          csvCols: [
            { key: 'id', label: 'ID' },
            { key: 'companyName', label: 'Company' },
            { key: 'contactPerson', label: 'Contact' },
            { key: 'email', label: 'Email' },
            { key: 'status', label: 'Status' },
          ],
        }
      }
      case 'Invoice': {
        const iGroups = ['Paid', 'Unpaid', 'Overdue'].map((s) => ({
          name: s,
          value: invoices.filter((i) => i.status === s).reduce((sum, i) => sum + (Number(i.grandTotal) || 0), 0),
        }))
        return {
          kpis: [
            { label: 'Total Invoiced', value: formatCurrency(invoices.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0), currency) },
            { label: 'Collected', value: formatCurrency(invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + (Number(i.grandTotal) || 0), 0), currency) },
            { label: 'Overdue', value: formatCurrency(invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + (Number(i.grandTotal) || 0), 0), currency) },
          ],
          chartType: 'bar',
          chartData: iGroups,
          dataKey: 'value',
          labelKey: 'name',
          rows: invoices,
          columns: [
            { key: 'invoiceNumber', header: 'Invoice #' },
            { key: 'customerName', header: 'Customer' },
            { key: 'grandTotal', header: 'Total', render: (r) => <span className="tabular-nums font-semibold">{formatCurrency(r.grandTotal, r.currency)}</span> },
            { key: 'dueDate', header: 'Due Date' },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} /> },
          ],
          csvCols: [
            { key: 'invoiceNumber', label: 'Invoice' },
            { key: 'customerName', label: 'Customer' },
            { key: 'grandTotal', label: 'Total' },
            { key: 'currency', label: 'Currency' },
            { key: 'status', label: 'Status' },
          ],
        }
      }
      default: {
        const totalRev = revenueSeries.reduce((s, r) => s + r.revenue, 0)
        const totalCol = revenueSeries.reduce((s, r) => s + r.collected, 0)
        return {
          kpis: [
            { label: `${periodMode} Billed Revenue`, value: formatCurrency(totalRev, currency) },
            { label: `${periodMode} Collected`, value: formatCurrency(totalCol, currency) },
            { label: 'Collection Rate', value: `${Math.round((totalCol / Math.max(1, totalRev)) * 100)}%` },
          ],
          chartType: 'line',
          chartData: revenueSeries,
          dataKey: 'revenue',
          labelKey: 'period',
          rows: revenueSeries.map((r, idx) => ({ id: `${idx}`, ...r })),
          columns: [
            { key: 'period', header: 'Period' },
            { key: 'revenue', header: 'Revenue', render: (r) => <span className="tabular-nums font-semibold">{formatCurrency(r.revenue, currency)}</span> },
            { key: 'collected', header: 'Collected', render: (r) => <span className="tabular-nums text-teal-700">{formatCurrency(r.collected, currency)}</span> },
          ],
          csvCols: [
            { key: 'period', label: 'Period' },
            { key: 'revenue', label: 'Revenue' },
            { key: 'collected', label: 'Collected' },
          ],
        }
      }
    }
  }, [activeTab, periodMode, employees, departments, projects, tasks, customers, invoices, currency, revenueSeries])

  const handleExport = () => {
    const ok = exportToCsv(
      `nexora-${activeTab.toLowerCase()}-report.csv`,
      reportConfig.rows,
      reportConfig.csvCols
    )
    if (ok) toast.success(`Exported ${activeTab} report CSV.`)
    else toast.error('No rows to export.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="Reports & Analytics"
        subtitle="Cross-module operational reporting with CSV export and print view."
        actions={
          <>
            <button type="button" onClick={handleExport} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-light bg-white px-3.5 text-xs font-semibold text-navy-midnight hover:bg-soft-white">
              <Download className="h-4 w-4 text-violet-royal" /> Export CSV
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-navy-midnight px-3.5 text-xs font-semibold text-white hover:bg-navy-deep">
              <Printer className="h-4 w-4" /> Print Report
            </button>
          </>
        }
      />

      {/* Tabs & Period Filter */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="nexora-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {REPORT_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab
                  ? 'border-navy-midnight bg-navy-midnight text-white'
                  : 'border-border-light bg-white text-slate-muted hover:bg-soft-white hover:text-slate-dark'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="inline-flex w-fit rounded-xl border border-border-light bg-white p-1">
          {['Monthly', 'Yearly'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setPeriodMode(mode)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                periodMode === mode ? 'bg-violet-soft text-violet-royal' : 'text-slate-muted'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {reportConfig.kpis.map((kpi) => (
          <StatCard key={kpi.label} label={kpi.label} value={kpi.value} />
        ))}
      </div>

      {/* Chart */}
      <Card className="print-card">
        <CardHeader title={`${activeTab} Report Visualization`} subtitle={`${periodMode} view (live workspace & baseline sample data)`} />
        <CardBody>
          <div className="h-[290px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              {reportConfig.chartType === 'line' ? (
                <LineChart data={reportConfig.chartData} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={formatCompactNumber} />
                  <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                  <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#6d5dfb" strokeWidth={2.5} dot={{ r: 3.5 }} />
                  <Line type="monotone" dataKey="collected" name="Collected" stroke="#14b8a6" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              ) : reportConfig.chartType === 'pie' ? (
                <PieChart>
                  <Pie data={reportConfig.chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={64} outerRadius={104} paddingAngle={3}>
                    {reportConfig.chartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              ) : (
                <BarChart data={reportConfig.chartData} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey={reportConfig.labelKey} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={formatCompactNumber} />
                  <Tooltip />
                  <Bar dataKey={reportConfig.dataKey} fill="#6d5dfb" radius={[8, 8, 0, 0]} maxBarSize={56} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      {/* Data Table */}
      <Card className="print-card">
        <CardHeader title={`${activeTab} Breakdown Table`} subtitle={`${reportConfig.rows.length} record(s)`} />
        <DataTable columns={reportConfig.columns} rows={reportConfig.rows} />
      </Card>
    </div>
  )
}
