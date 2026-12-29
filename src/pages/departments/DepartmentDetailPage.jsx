import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, Users, Wallet } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { EmptyState } from '../../components/common/EmptyState'
import { StatCard } from '../../components/common/StatCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useData } from '../../hooks/useData'
import { formatCurrency, getInitials } from '../../utils/formatters'

export function DepartmentDetailPage() {
  const { id } = useParams()
  const { departments, employees, projects, settings } = useData()
  const dept = departments.find((d) => d.id === id)

  if (!dept) {
    return (
      <Card>
        <EmptyState
          title="Department not found"
          action={<Link to="/departments" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Back</Link>}
        />
      </Card>
    )
  }

  const members = employees.filter((e) => e.department === dept.name)
  const deptProjects = projects.filter((p) => p.department === dept.name)

  return (
    <div className="space-y-6">
      <Link to="/departments" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-navy-midnight">
        <ArrowLeft className="h-4 w-4" /> Back to Departments
      </Link>

      <Card>
        <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-navy-midnight sm:text-2xl">{dept.name}</h2>
              <StatusBadge label={dept.status} />
            </div>
            <p className="text-sm text-slate-muted">{dept.description}</p>
            <p className="text-xs font-medium text-navy-deep">Manager: {dept.managerName || 'Unassigned'}</p>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Team Members" value={members.length} icon={Users} tone="violet" />
        <StatCard label="Department Budget" value={formatCurrency(dept.budget, settings.currency)} icon={Wallet} tone="teal" />
        <StatCard label="Performance" value={`${dept.performance}%`} icon={Building2} tone="navy" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Team Members" subtitle={`${members.length} employees in ${dept.name}`} />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {members.length > 0 ? members.map((m) => (
              <Link key={m.id} to={`/employees/${m.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-soft-white sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-midnight text-xs font-bold text-teal-accent">{getInitials(m.name)}</div>
                  <div>
                    <p className="text-sm font-semibold text-navy-midnight">{m.name}</p>
                    <p className="text-xs text-slate-muted">{m.jobTitle}</p>
                  </div>
                </div>
                <StatusBadge label={m.status} />
              </Link>
            )) : <p className="px-6 py-8 text-center text-sm text-slate-muted">No employees assigned yet.</p>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Department Projects" subtitle={`${deptProjects.length} projects`} />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {deptProjects.length > 0 ? deptProjects.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-soft-white sm:px-6">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-midnight">{p.name}</p>
                  <p className="text-xs text-slate-muted">{p.client} · {p.progress}%</p>
                </div>
                <StatusBadge label={p.status} />
              </Link>
            )) : <p className="px-6 py-8 text-center text-sm text-slate-muted">No linked projects yet.</p>}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
