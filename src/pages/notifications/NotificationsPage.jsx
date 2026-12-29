import { useMemo, useState } from 'react'
import { Bell, CheckCheck, MailOpen, Trash2 } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'
import { FilterDropdown } from '../../components/common/FilterDropdown'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useData } from '../../hooks/useData'
import { useToast } from '../../hooks/useToast'
import { formatRelativeTime } from '../../utils/formatters'

export function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
  } = useData()
  const toast = useToast()

  const [categoryFilter, setCategoryFilter] = useState('All')
  const [readFilter, setReadFilter] = useState('All')
  const [confirmClear, setConfirmClear] = useState(false)

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      const matchCat = categoryFilter === 'All' || n.category === categoryFilter
      const matchRead =
        readFilter === 'All' ||
        (readFilter === 'Unread' && !n.read) ||
        (readFilter === 'Read' && n.read)
      return matchCat && matchRead
    })
  }, [notifications, categoryFilter, readFilter])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Alerts"
        title="Notification Center"
        subtitle={`${unreadCount} unread alert${unreadCount === 1 ? '' : 's'} persisted in localStorage.`}
        actions={
          <>
            <button
              type="button"
              onClick={() => { markAllNotificationsRead(); toast.success('All notifications marked read.') }}
              disabled={unreadCount === 0}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-light bg-white px-3.5 text-xs font-semibold text-navy-midnight hover:bg-soft-white disabled:opacity-50"
            >
              <CheckCheck className="h-4 w-4 text-teal-accent" /> Mark all read
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={notifications.length === 0}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" /> Clear all
            </button>
          </>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-border-light p-4 sm:p-5">
          <FilterDropdown value={readFilter} onChange={setReadFilter} options={['All', 'Unread', 'Read']} label="Read filter" />
          <FilterDropdown value={categoryFilter} onChange={setCategoryFilter} options={['All', 'Finance', 'Project', 'Task', 'HR', 'Security', 'System']} label="Category filter" />
        </div>

        <div className="divide-y divide-border-light">
          {filtered.length > 0 ? filtered.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
                n.read ? 'bg-white' : 'bg-violet-soft/30'
              }`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-slate-300' : 'bg-violet-royal'}`} />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-navy-midnight">{n.title}</p>
                    <StatusBadge label={n.category} />
                  </div>
                  <p className="text-xs leading-relaxed text-slate-muted">{n.message}</p>
                  <p className="text-[11px] font-medium text-slate-muted">{formatRelativeTime(n.timestamp)}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id, !n.read)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-light bg-white px-2.5 py-1.5 text-xs font-medium text-slate-dark hover:bg-soft-white"
                >
                  <MailOpen className="h-3.5 w-3.5" />
                  {n.read ? 'Mark unread' : 'Mark read'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteNotification(n.id)}
                  aria-label="Delete notification"
                  className="rounded-lg p-1.5 text-slate-muted hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )) : (
            <EmptyState icon={Bell} title="No notifications" description="Nothing matches this filter right now." />
          )}
        </div>
      </Card>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all notifications?"
        message="This removes every notification from localStorage."
        confirmLabel="Clear All"
        onConfirm={() => { clearAllNotifications(); toast.info('Notifications cleared.') }}
      />
    </div>
  )
}
