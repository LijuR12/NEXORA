import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, Calendar, CheckSquare, Mail, MapPin, Phone } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useData } from '../../hooks/useData'
import { formatShortDate, getInitials } from '../../utils/formatters'

export function EmployeeDetailPage() {
  const { id } = useParams()
  const { employees, tasks, projects } = useData()
  const employee = employees.find((e) => e.id === id)

  if (!employee) {
    return (
      <Card>
        <EmptyState
          title="Employee not found"
          description="This employee record may have been deleted."
          action={
            <Link to="/employees" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white">
              <ArrowLeft className="h-4 w-4" /> Back to Employees
            </Link>
          }
        />
      </Card>
    )
  }

  const assignedTasks = tasks.filter((t) => t.assigneeId === employee.id)
  const memberProjects = projects.filter(
    (p) => p.teamMembers?.includes(employee.id) || p.manager === employee.name
  )

  return (
    <div className="space-y-6">
      <Link
        to="/employees"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-navy-midnight"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Employees
      </Link>

      <Card>
        <CardBody className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-navy-midnight text-2xl font-bold text-teal-accent">
            {getInitials(employee.name)}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-navy-midnight sm:text-2xl">{employee.name}</h2>
              <StatusBadge label={employee.status} />
            </div>
            <p className="text-sm font-medium text-slate-muted">
              {employee.jobTitle} · {employee.id}
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-slate-dark">
              <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-violet-royal" />{employee.email}</span>
              <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-violet-royal" />{employee.phone || '—'}</span>
              <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-violet-royal" />{employee.department}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-violet-royal" />{employee.location || 'Dubai, UAE'}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-violet-royal" />Joined {formatShortDate(employee.joiningDate)}</span>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Assigned Projects" subtitle={`${memberProjects.length} active or past projects`} />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {memberProjects.length > 0 ? (
              memberProjects.map((p) => (
                <Link key={p.id} to={`/projects/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-soft-white sm:px-6">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-midnight">{p.name}</p>
                    <p className="text-xs text-slate-muted">{p.client} · {p.progress}%</p>
                  </div>
                  <StatusBadge label={p.status} />
                </Link>
              ))
            ) : (
              <p className="px-6 py-8 text-center text-sm text-slate-muted">No linked projects yet.</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Assigned Tasks" subtitle={`${assignedTasks.length} tracked task(s)`} />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {assignedTasks.length > 0 ? (
              assignedTasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-violet-royal" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-midnight">{t.title}</p>
                      <p className="text-xs text-slate-muted">Due {formatShortDate(t.dueDate)}</p>
                    </div>
                  </div>
                  <StatusBadge label={t.status} />
                </div>
              ))
            ) : (
              <p className="px-6 py-8 text-center text-sm text-slate-muted">No tasks currently assigned.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
