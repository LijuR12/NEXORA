import { useMemo, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { DataTable } from '../../components/common/DataTable'
import { FilterDropdown } from '../../components/common/FilterDropdown'
import { PageHeader } from '../../components/common/PageHeader'
import { SearchBar } from '../../components/common/SearchBar'
import { StatCard } from '../../components/common/StatCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useData } from '../../hooks/useData'
import { formatDateTime, formatRelativeTime } from '../../utils/formatters'

export function ActivityLogsPage() {
  const { activities } = useData()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [roleFilter, setRoleFilter] = useState('All')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activities.filter((a) => {
      const matchSearch =
        !q ||
        a.action.toLowerCase().includes(q) ||
        a.user.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      const matchCat = categoryFilter === 'All' || a.category === categoryFilter
      const matchRole = roleFilter === 'All' || a.role === roleFilter
      return matchSearch && matchCat && matchRole
    })
  }, [activities, search, categoryFilter, roleFilter])

  const columns = [
    {
      key: 'user',
      header: 'User',
      render: (a) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-navy-midnight">{a.user}</span>
          <StatusBadge label={a.role} />
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (a) => <StatusBadge label={a.category} /> },
    { key: 'action', header: 'Action', render: (a) => <span className="text-xs text-slate-dark">{a.action}</span> },
    {
      key: 'timestamp',
      header: 'Timestamp',
      align: 'right',
      render: (a) => (
        <div className="whitespace-nowrap text-right text-xs">
          <p className="font-medium text-navy-midnight">{formatRelativeTime(a.timestamp)}</p>
          <p className="text-[11px] text-slate-muted">{formatDateTime(a.timestamp)}</p>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security & Audit"
        title="Activity Logs"
        subtitle="Audit trail of logins, employee updates, project milestones, tasks, and invoice changes."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Recorded Events" value={activities.length} icon={ShieldCheck} tone="navy" />
        <StatCard label="Login Events" value={activities.filter((a) => a.category === 'Login').length} icon={ShieldCheck} tone="violet" />
        <StatCard label="Financial Changes" value={activities.filter((a) => a.category === 'Invoice').length} icon={ShieldCheck} tone="teal" />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border-light p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchBar value={search} onChange={setSearch} placeholder="Search user, action, or category..." className="sm:max-w-sm" />
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <FilterDropdown value={categoryFilter} onChange={setCategoryFilter} options={['All', 'Login', 'Employee', 'Project', 'Task', 'Invoice', 'Security', 'System']} label="Category" />
            <FilterDropdown value={roleFilter} onChange={setRoleFilter} options={['All', 'ADMIN', 'HR', 'MANAGER', 'EMPLOYEE', 'FINANCE']} label="Role" />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filtered}
          emptyTitle="No activity records match"
          renderMobileCard={(a) => (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-navy-midnight">{a.user}</span>
                  <StatusBadge label={a.role} />
                </div>
                <StatusBadge label={a.category} />
              </div>
              <p className="text-xs text-slate-dark">{a.action}</p>
              <p className="text-[11px] text-slate-muted">{formatDateTime(a.timestamp)}</p>
            </div>
          )}
        />
      </Card>
    </div>
  )
}
