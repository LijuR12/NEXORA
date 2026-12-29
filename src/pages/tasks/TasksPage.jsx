import { useMemo, useState } from 'react'
import { AlertCircle, Columns3, List, Pencil, Plus, Trash2 } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { DataTable } from '../../components/common/DataTable'
import { FilterDropdown } from '../../components/common/FilterDropdown'
import { Modal } from '../../components/common/Modal'
import { PageHeader } from '../../components/common/PageHeader'
import { SearchBar } from '../../components/common/SearchBar'
import { StatusBadge } from '../../components/common/StatusBadge'
import { FormInput } from '../../components/forms/FormInput'
import { SelectInput } from '../../components/forms/SelectInput'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { formatShortDate, isOverdueDate } from '../../utils/formatters'

const TASK_STATUSES = ['To Do', 'In Progress', 'Review', 'Completed']
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']

const EMPTY_TASK = {
  title: '',
  description: '',
  projectId: '',
  assigneeId: '',
  priority: 'Medium',
  status: 'To Do',
  startDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
}

export function TasksPage() {
  const { currentUser } = useApp()
  const { tasks, projects, employees, addTask, updateTask, deleteTask } = useData()
  const toast = useToast()

  const [view, setView] = useState('kanban')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_TASK)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((t) => {
      const matchSearch = !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)
      const matchPriority = priorityFilter === 'All' || t.priority === priorityFilter
      const matchStatus = statusFilter === 'All' || t.status === statusFilter
      return matchSearch && matchPriority && matchStatus
    })
  }, [tasks, search, priorityFilter, statusFilter])

  const openAdd = (presetStatus = 'To Do') => {
    setEditing(null)
    setForm({
      ...EMPTY_TASK,
      status: presetStatus,
      projectId: projects[0]?.id || '',
      assigneeId: employees[0]?.id || '',
    })
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (task) => {
    setEditing(task)
    setForm({ ...task })
    setErrors({})
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Task title is required.'
    if (!form.dueDate) nextErrors.dueDate = 'Due date is required.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    if (editing) {
      updateTask(editing.id, form, currentUser)
      toast.success('Task updated.')
    } else {
      addTask(form, currentUser)
      toast.success('Task created.')
    }
    setModalOpen(false)
  }

  const handleStatusChange = (task, nextStatus) => {
    updateTask(task.id, { title: task.title, status: nextStatus }, currentUser)
    toast.info(`Moved "${task.title}" to ${nextStatus}.`)
  }

  const getEmployeeName = (id) => employees.find((e) => e.id === id)?.name || 'Unassigned'
  const getProjectName = (id) => projects.find((p) => p.id === id)?.name || '—'

  const columns = [
    {
      key: 'title',
      header: 'Task',
      render: (t) => {
        const overdue = isOverdueDate(t.dueDate, t.status)
        return (
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold text-navy-midnight">{t.title}</p>
              {overdue ? <StatusBadge label="Overdue" /> : null}
            </div>
            <p className="truncate text-xs text-slate-muted">{getProjectName(t.projectId)}</p>
          </div>
        )
      },
    },
    { key: 'assignee', header: 'Assignee', render: (t) => <span className="whitespace-nowrap text-xs text-slate-dark">{getEmployeeName(t.assigneeId)}</span> },
    { key: 'priority', header: 'Priority', render: (t) => <StatusBadge label={t.priority} /> },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <select
          value={t.status}
          onChange={(e) => handleStatusChange(t, e.target.value)}
          aria-label={`Change status for ${t.title}`}
          className="rounded-lg border border-border-light bg-white px-2 py-1 text-xs font-semibold text-navy-midnight focus:border-violet-royal focus:outline-none"
        >
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
    { key: 'dueDate', header: 'Due Date', render: (t) => <span className={`whitespace-nowrap text-xs font-medium ${isOverdueDate(t.dueDate, t.status) ? 'text-rose-600' : 'text-slate-muted'}`}>{formatShortDate(t.dueDate)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (t) => (
        <div className="flex justify-end gap-1">
          <button type="button" onClick={() => openEdit(t)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft hover:text-violet-royal"><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={() => setDeleteTarget(t)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Execution"
        title="Task Management"
        subtitle="Kanban workflow, priority tracking, status updates, and overdue alerts."
        actions={
          <button type="button" onClick={() => openAdd('To Do')} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">
            <Plus className="h-4 w-4" /> Create Task
          </button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." className="sm:max-w-xs" />
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <FilterDropdown value={priorityFilter} onChange={setPriorityFilter} options={['All', ...PRIORITIES]} label="Priority" />
            <FilterDropdown value={statusFilter} onChange={setStatusFilter} options={['All', ...TASK_STATUSES]} label="Status" />
            <div className="inline-flex rounded-xl border border-border-light bg-soft-white p-1">
              <button type="button" onClick={() => setView('kanban')} aria-label="Kanban view" className={`flex h-8 w-8 items-center justify-center rounded-lg ${view === 'kanban' ? 'bg-white text-navy-midnight shadow-xs' : 'text-slate-muted'}`}>
                <Columns3 className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setView('list')} aria-label="List view" className={`flex h-8 w-8 items-center justify-center rounded-lg ${view === 'list' ? 'bg-white text-navy-midnight shadow-xs' : 'text-slate-muted'}`}>
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {view === 'list' ? (
          <DataTable
            columns={columns}
            rows={filtered}
            emptyTitle="No tasks match"
            renderMobileCard={(t) => {
              const overdue = isOverdueDate(t.dueDate, t.status)
              return (
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-midnight">{t.title}</p>
                      <p className="text-xs text-slate-muted">{getProjectName(t.projectId)}</p>
                    </div>
                    <StatusBadge label={overdue ? 'Overdue' : t.priority} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusChange(t, e.target.value)}
                      className="rounded-lg border border-border-light bg-white px-2 py-1 text-xs font-semibold text-navy-midnight"
                    >
                      {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => openEdit(t)} className="rounded-lg p-1.5 text-slate-muted hover:bg-violet-soft"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => setDeleteTarget(t)} className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              )
            }}
          />
        ) : null}
      </Card>

      {/* Kanban Board */}
      {view === 'kanban' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TASK_STATUSES.map((status) => {
            const colTasks = filtered.filter((t) => t.status === status)
            return (
              <div key={status} className="flex flex-col rounded-2xl border border-border-light bg-white/70 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge label={status} />
                    <span className="tabular-nums text-xs font-bold text-slate-muted">{colTasks.length}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAdd(status)}
                    aria-label={`Add task to ${status}`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-muted hover:bg-white hover:text-navy-midnight"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {colTasks.map((t) => {
                    const overdue = isOverdueDate(t.dueDate, t.status)
                    return (
                      <div key={t.id} className="space-y-2.5 rounded-xl border border-border-light bg-white p-3.5 shadow-[var(--shadow-card)]">
                        <div className="flex items-start justify-between gap-2">
                          <StatusBadge label={t.priority} />
                          <div className="flex items-center gap-0.5">
                            <button type="button" onClick={() => openEdit(t)} className="rounded p-1 text-slate-muted hover:bg-violet-soft hover:text-violet-royal"><Pencil className="h-3.5 w-3.5" /></button>
                            <button type="button" onClick={() => setDeleteTarget(t)} className="rounded p-1 text-slate-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        </div>

                        <div>
                          <p className="text-[13.5px] font-semibold leading-snug text-navy-midnight">{t.title}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-muted">{t.description}</p>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-muted">
                          <span className="truncate">{getEmployeeName(t.assigneeId)}</span>
                          <span className={`inline-flex shrink-0 items-center gap-1 font-semibold ${overdue ? 'text-rose-600' : ''}`}>
                            {overdue ? <AlertCircle className="h-3 w-3" /> : null}
                            {formatShortDate(t.dueDate)}
                          </span>
                        </div>

                        <select
                          value={t.status}
                          onChange={(e) => handleStatusChange(t, e.target.value)}
                          aria-label={`Move ${t.title}`}
                          className="h-8 w-full rounded-lg border border-border-light bg-soft-white px-2 text-[11.5px] font-semibold text-navy-midnight focus:border-violet-royal focus:outline-none"
                        >
                          {TASK_STATUSES.map((s) => <option key={s} value={s}>Move to: {s}</option>)}
                        </select>
                      </div>
                    )
                  })}
                  {colTasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border-light px-3 py-6 text-center text-xs text-slate-muted">
                      No tasks in {status}
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Task' : 'Create Task'}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-10 rounded-xl border border-border-light bg-white px-4 text-sm font-medium text-slate-dark hover:bg-soft-white">Cancel</button>
            <button type="submit" form="task-form" className="min-h-10 rounded-xl bg-navy-midnight px-4 text-sm font-semibold text-white hover:bg-navy-deep">{editing ? 'Save Changes' : 'Create Task'}</button>
          </>
        }
      >
        <form id="task-form" onSubmit={handleSave} className="space-y-4">
          <FormInput label="Task Title" name="title" required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} error={errors.title} />
          <FormInput label="Description" name="description" multiline rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectInput label="Project" name="projectId" value={form.projectId} onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))} options={projects.map((p) => ({ value: p.id, label: p.name }))} />
            <SelectInput label="Assignee" name="assigneeId" value={form.assigneeId} onChange={(e) => setForm((f) => ({ ...f, assigneeId: e.target.value }))} options={employees.map((e) => ({ value: e.id, label: e.name }))} />
            <SelectInput label="Priority" name="priority" value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))} options={PRIORITIES} />
            <SelectInput label="Status" name="status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={TASK_STATUSES} />
            <FormInput label="Start Date" name="startDate" type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
            <FormInput label="Due Date" name="dueDate" type="date" required value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} error={errors.dueDate} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete task?"
        message={`Remove "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete Task"
        onConfirm={() => {
          deleteTask(deleteTarget.id, deleteTarget.title, currentUser)
          toast.info(`Deleted "${deleteTarget.title}".`)
        }}
      />
    </div>
  )
}
