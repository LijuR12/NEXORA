import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, CheckSquare, Users, Wallet } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../../components/common/Card'
import { EmptyState } from '../../components/common/EmptyState'
import { StatCard } from '../../components/common/StatCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useData } from '../../hooks/useData'
import { formatCurrency, formatShortDate, getInitials } from '../../utils/formatters'

export function ProjectDetailPage() {
  const { id } = useParams()
  const { projects, tasks, employees, settings } = useData()
  const project = projects.find((p) => p.id === id)

  if (!project) {
    return (
      <Card>
        <EmptyState
          title="Project not found"
          action={<Link to="/projects" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Back to Projects</Link>}
        />
      </Card>
    )
  }

  const projectTasks = tasks.filter((t) => t.projectId === project.id)
  const team = employees.filter((e) => (project.teamMembers || []).includes(e.id))

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-navy-midnight">
        <ArrowLeft className="h-4 w-4" /> Back to Projects
      </Link>

      <Card>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-violet-royal">{project.id} · {project.client}</p>
              <h2 className="mt-1 text-xl font-bold text-navy-midnight sm:text-2xl">{project.name}</h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-muted">{project.description}</p>
            </div>
            <StatusBadge label={project.status} />
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-muted">Overall Completion</span>
              <span className="tabular-nums text-navy-midnight">{project.progress}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${project.status === 'Completed' ? 'bg-teal-accent' : 'bg-violet-royal'}`} style={{ width: `${project.progress}%` }} />
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Budget" value={formatCurrency(project.budget, settings.currency)} icon={Wallet} tone="teal" />
        <StatCard label="Tasks" value={projectTasks.length} icon={CheckSquare} tone="violet" />
        <StatCard label="Team Size" value={team.length} icon={Users} tone="navy" />
        <StatCard label="Due Date" value={formatShortDate(project.dueDate)} icon={Calendar} tone="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Project Team" subtitle={`Manager: ${project.manager}`} />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {team.length > 0 ? team.map((m) => (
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
            )) : <p className="px-6 py-8 text-center text-sm text-slate-muted">No team members assigned.</p>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Project Tasks" subtitle="Linked deliverables" />
          <CardBody className="divide-y divide-border-light/70 p-0 sm:p-0">
            {projectTasks.length > 0 ? projectTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-midnight">{t.title}</p>
                  <p className="text-xs text-slate-muted">Due {formatShortDate(t.dueDate)}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <StatusBadge label={t.priority} />
                  <StatusBadge label={t.status} />
                </div>
              </div>
            )) : <p className="px-6 py-8 text-center text-sm text-slate-muted">No tasks linked to this project.</p>}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
