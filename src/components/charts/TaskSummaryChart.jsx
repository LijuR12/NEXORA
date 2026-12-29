import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useData } from '../../hooks/useData'
import { isOverdueDate } from '../../utils/formatters'
import { Card, CardBody, CardHeader } from '../common/Card'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="rounded-xl border border-border-light bg-white px-3 py-2 text-xs shadow-[var(--shadow-dropdown)]">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.payload.color }} />
        <span className="font-semibold text-navy-midnight">{item.name}:</span>
        <span className="tabular-nums text-slate-dark">{item.value} tasks</span>
      </div>
    </div>
  )
}

/**
 * Live Donut chart summarizing tasks from DataProvider / localStorage.
 */
export function TaskSummaryChart() {
  const { tasks } = useData()

  const completed = tasks.filter((t) => t.status === 'Completed').length
  const inProgress = tasks.filter((t) => t.status === 'In Progress' || t.status === 'Review').length
  const overdue = tasks.filter((t) => isOverdueDate(t.dueDate, t.status)).length
  const todo = tasks.filter((t) => t.status === 'To Do' && !isOverdueDate(t.dueDate, t.status)).length

  const summary = [
    { name: 'Completed', value: completed, color: '#14b8a6' },
    { name: 'In Progress / Review', value: inProgress, color: '#6d5dfb' },
    { name: 'To Do', value: todo, color: '#64748b' },
    { name: 'Overdue', value: overdue, color: '#ef4444' },
  ]

  const totalTasks = summary.reduce((sum, item) => sum + item.value, 0)
  const completionRate = totalTasks ? Math.round((completed / totalTasks) * 100) : 0

  return (
    <Card className="flex h-full flex-col">
      <CardHeader title="Task Summary" subtitle="Live breakdown across active workflows" />
      <CardBody className="flex flex-1 flex-col justify-between gap-5">
        <div className="relative h-[200px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart>
              <Pie
                data={summary.filter((s) => s.value > 0)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={82}
                paddingAngle={3}
                strokeWidth={0}
              >
                {summary.filter((s) => s.value > 0).map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-nums text-2xl font-bold text-navy-midnight">{completionRate}%</span>
            <span className="text-[11px] font-medium text-slate-muted">Completed</span>
          </div>
        </div>

        <ul className="space-y-2.5">
          {summary.map((item) => {
            const share = totalTasks ? Math.round((item.value / totalTasks) * 100) : 0
            return (
              <li key={item.name} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate font-medium text-slate-dark">{item.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums font-semibold text-navy-midnight">{item.value}</span>
                  <span className="tabular-nums w-9 text-right text-slate-muted">{share}%</span>
                </div>
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}
