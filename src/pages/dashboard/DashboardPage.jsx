import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  FileWarning,
  FolderKanban,
  Info,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { RevenueChart } from '../../components/charts/RevenueChart'
import { TaskSummaryChart } from '../../components/charts/TaskSummaryChart'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { StatCard } from '../../components/common/StatCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import {
  formatCurrency,
  formatRelativeTime,
  formatShortDate,
  getInitials,
  isOverdueDate,
} from '../../utils/formatters'

const PROJECT_STATUS_FILTERS = ['All', 'In Progress', 'On Hold', 'Completed']

const ACTIVITY_TONES = {
  Invoice: 'bg-teal-soft text-teal-700',
  Project: 'bg-violet-soft text-violet-royal',
  Employee: 'bg-sky-50 text-sky-700',
  Task: 'bg-emerald-50 text-emerald-700',
  Login: 'bg-slate-100 text-navy-deep',
  Security: 'bg-rose-50 text-rose-700',
  System: 'bg-slate-100 text-navy-deep',
}

/**
 * Module 2 — Executive Dashboard Page.
 * Live-synced with DataProvider (localStorage), preserving Stage 1 visual identity.
 */
export function DashboardPage() {
  const { currentUser, globalSearch } = useApp()
  const { employees, departments, projects, tasks, invoices, activities, settings } = useData()
  const [statusFilter, setStatusFilter] = useState('All')
  const currency = settings.currency || 'AED'

  const metrics = useMemo(() => {
    const activeProjects = projects.filter((p) => p.status === 'In Progress').length
    const completedProjects = projects.filter((p) => p.status === 'Completed').length
    const pendingTasks = tasks.filter((t) => t.status !== 'Completed').length
    const overdueTasks = tasks.filter((t) => isOverdueDate(t.dueDate, t.status)).length
    const totalRevenue = invoices.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0)
    const unpaidInvoices = invoices.filter((i) => i.status === 'Unpaid' || i.status === 'Overdue')
    const unpaidSum = unpaidInvoices.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0)
    const activeEmployees = employees.filter((e) => e.status === 'Active').length
    const avgProgress = projects.length
      ? Math.round(projects.reduce((s, p) => s + (Number(p.progress) || 0), 0) / projects.length)
      : 0

    return {
      activeProjects,
      completedProjects,
      pendingTasks,
      overdueTasks,
      totalRevenue,
      unpaidCount: unpaidInvoices.length,
      unpaidSum,
      activeEmployees,
      avgProgress,
    }
  }, [employees, projects, tasks, invoices])

  const filteredProjects = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    return projects.filter((project) => {
      const matchesStatus = statusFilter === 'All' || project.status === statusFilter
      const matchesSearch =
        !query ||
        project.name.toLowerCase().includes(query) ||
        project.client.toLowerCase().includes(query) ||
        project.manager.toLowerCase().includes(query) ||
        project.id.toLowerCase().includes(query)
      return matchesStatus && matchesSearch
    }).slice(0, 6)
  }, [projects, statusFilter, globalSearch])

  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'Completed')
      .slice()
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5)
  }, [tasks])

  const secondaryMetrics = [
    {
      label: 'Total Departments',
      value: departments.length,
      icon: Building2,
      helper: 'Active business units',
    },
    {
      label: 'Completed Projects',
      value: metrics.completedProjects,
      icon: CheckCircle2,
      helper: `${projects.length} total tracked`,
    },
    {
      label: 'Unpaid / Overdue',
      value: String(metrics.unpaidCount),
      icon: FileWarning,
      helper: formatCurrency(metrics.unpaidSum, currency),
    },
    {
      label: 'Avg Project Progress',
      value: `${metrics.avgProgress}%`,
      icon: TrendingUp,
      helper: 'Portfolio completion',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-violet-royal">
            {currentUser.department}
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-navy-midnight sm:text-2xl">
            Good morning, {currentUser.name.split(' ')[0]}
          </h2>
          <p className="mt-1 text-sm text-slate-muted">
            Live operational snapshot synced with your localStorage workspace data.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-border-light bg-white px-3.5 py-2 text-xs font-medium text-slate-muted shadow-[var(--shadow-card)]">
          <Info className="h-3.5 w-3.5 shrink-0 text-violet-royal" />
          <span>Frontend demo mode · Data persisted in localStorage</span>
        </div>
      </div>

      {/* Primary 4 KPI Summary Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Employees"
          value={employees.length}
          trend={`${metrics.activeEmployees} active`}
          trendDirection="up"
          helperText="directory"
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Active Projects"
          value={metrics.activeProjects}
          trend={`${metrics.completedProjects} completed`}
          trendDirection="up"
          helperText="portfolio"
          icon={FolderKanban}
          tone="violet"
        />
        <StatCard
          label="Pending Tasks"
          value={metrics.pendingTasks}
          trend={`${metrics.overdueTasks} overdue`}
          trendDirection={metrics.overdueTasks > 0 ? 'down' : 'up'}
          helperText="open items"
          icon={CheckSquare}
          tone="amber"
        />
        <StatCard
          label="Total Billed Revenue"
          value={formatCurrency(metrics.totalRevenue, currency)}
          trend="+14.6%"
          trendDirection="up"
          helperText={`${invoices.length} invoices`}
          icon={Wallet}
          tone="teal"
        />
      </section>

      {/* Secondary Compact Strip */}
      <section
        aria-label="Additional operational indicators"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {secondaryMetrics.map((metric) => {
          const Icon = metric.icon
          return (
            <div
              key={metric.label}
              className="flex items-center gap-3.5 rounded-xl border border-border-light bg-white px-4 py-3.5 shadow-[var(--shadow-card)]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft-white text-navy-deep ring-1 ring-border-light">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-medium text-slate-muted">{metric.label}</p>
                <div className="flex items-baseline gap-2">
                  <span className="tabular-nums text-[15px] font-bold text-navy-midnight">{metric.value}</span>
                  <span className="truncate text-[11px] text-slate-muted">{metric.helper}</span>
                </div>
              </div>
            </div>
          )
        })}
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <RevenueChart />
        </div>
        <div className="min-w-0 xl:col-span-4">
          <TaskSummaryChart />
        </div>
      </section>

      {/* Recent Projects */}
      <section>
        <Card>
          <CardHeader
            title="Recent Projects"
            subtitle="Active delivery status, budget allocation, and progress"
            action={
              <div className="flex flex-wrap items-center gap-1.5">
                {PROJECT_STATUS_FILTERS.map((filter) => {
                  const active = statusFilter === filter
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStatusFilter(filter)}
                      className={`min-h-8 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-navy-midnight bg-navy-midnight text-white'
                          : 'border-border-light bg-white text-slate-muted hover:bg-soft-white hover:text-slate-dark'
                      }`}
                    >
                      {filter}
                    </button>
                  )
                })}
              </div>
            }
          />

          <div className="nexora-scrollbar hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border-light bg-soft-white/80 text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
                  <th className="px-6 py-3">Project</th>
                  <th className="px-4 py-3">Manager</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Budget</th>
                  <th className="px-6 py-3 text-right">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light/70 text-[13.5px]">
                {filteredProjects.length > 0 ? filteredProjects.map((project) => (
                  <tr key={project.id} className="transition-colors hover:bg-soft-white/60">
                    <td className="px-6 py-3.5">
                      <Link to={`/projects/${project.id}`} className="font-semibold text-navy-midnight hover:text-violet-royal">
                        {project.name}
                      </Link>
                      <div className="mt-0.5 text-xs text-slate-muted">{project.id} · {project.client}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10.5px] font-bold text-navy-deep">
                          {getInitials(project.manager)}
                        </span>
                        <span className="whitespace-nowrap text-[13px] text-slate-dark">{project.manager}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge label={project.status} /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex min-w-28 items-center gap-2.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              project.status === 'Completed'
                                ? 'bg-teal-accent'
                                : project.status === 'On Hold'
                                  ? 'bg-amber-500'
                                  : 'bg-violet-royal'
                            }`}
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="tabular-nums w-9 text-right text-xs font-semibold text-slate-dark">{project.progress}%</span>
                      </div>
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-4 py-3.5 font-medium text-slate-dark">{formatCurrency(project.budget, currency)}</td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right text-xs font-medium text-slate-muted">{formatShortDate(project.dueDate)}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-muted">
                      No projects match your current filter or search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border-light md:hidden">
            {filteredProjects.length > 0 ? filteredProjects.map((project) => (
              <Link key={project.id} to={`/projects/${project.id}`} className="block space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-midnight">{project.name}</p>
                    <p className="mt-0.5 text-xs text-slate-muted">{project.id} · {project.client}</p>
                  </div>
                  <StatusBadge label={project.status} />
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        project.status === 'Completed'
                          ? 'bg-teal-accent'
                          : project.status === 'On Hold'
                            ? 'bg-amber-500'
                            : 'bg-violet-royal'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <span className="tabular-nums text-xs font-semibold text-slate-dark">{project.progress}%</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-muted">
                  <span>{project.manager}</span>
                  <span className="tabular-nums font-medium text-slate-dark">
                    {formatCurrency(project.budget, currency)} · {formatShortDate(project.dueDate)}
                  </span>
                </div>
              </Link>
            )) : (
              <div className="p-6 text-center text-sm text-slate-muted">No projects match your current filter or search query.</div>
            )}
          </div>
        </Card>
      </section>

      {/* Bottom Row: Activities + Upcoming Deadlines */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-6">
          <CardHeader
            title="Recent Activities"
            subtitle="Live actions logged across your workspace"
            action={
              <Link to="/activity-logs" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-royal hover:text-violet-hover">
                View logs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {activities.slice(0, 5).map((activity) => (
              <div key={activity.id} className="flex items-start gap-3.5 px-5 py-3.5 sm:px-6">
                <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${ACTIVITY_TONES[activity.category] || ACTIVITY_TONES.System}`}>
                  <Activity className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-relaxed text-slate-dark">
                    <span className="font-semibold text-navy-midnight">{activity.user}</span>{' '}
                    {activity.action}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-muted">{formatRelativeTime(activity.timestamp)}</p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card className="min-w-0 lg:col-span-6">
          <CardHeader
            title="Upcoming Deadlines"
            subtitle="Next open tasks ordered by due date"
            action={
              <Link to="/tasks" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-royal hover:text-violet-hover">
                All tasks <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {upcomingDeadlines.length > 0 ? upcomingDeadlines.map((item) => {
              const overdue = isOverdueDate(item.dueDate, item.status)
              return (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-soft-white text-navy-deep ring-1 ring-border-light">
                      <CalendarClock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-navy-midnight">{item.title}</p>
                      <p className={`mt-0.5 text-[11.5px] ${overdue ? 'font-semibold text-rose-600' : 'text-slate-muted'}`}>
                        {item.status} · Due {formatShortDate(item.dueDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge label={overdue ? 'Overdue' : item.priority} />
                  </div>
                </div>
              )
            }) : (
              <p className="px-6 py-8 text-center text-sm text-slate-muted">All tasks completed!</p>
            )}
          </CardBody>
        </Card>
      </section>
    </div>
  )
}
