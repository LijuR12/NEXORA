import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Shield,
  User,
  X,
} from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { formatRelativeTime, getInitials } from '../../utils/formatters'
import { getRouteMeta, ROLE_PROFILES, ROLES } from '../../utils/navigation'

export function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const meta = getRouteMeta(pathname)
  const {
    openMobileSidebar,
    globalSearch,
    setGlobalSearch,
    activeRole,
    setActiveRole,
    currentUser,
    logout,
  } = useApp()
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    logActivity,
  } = useData()

  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const notifRef = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
        setMobileSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const handleLogout = () => {
    logActivity('Login', 'Signed out of NEXORA Workspace', currentUser.name, currentUser.role)
    logout()
    setProfileOpen(false)
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-border-light bg-surface-card/95 backdrop-blur-sm">
      <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={openMobileSidebar}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-light text-slate-dark transition-colors hover:bg-soft-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-navy-midnight sm:text-lg">
              {meta.label}
            </h1>
            <p className="hidden truncate text-[11px] font-medium text-slate-muted sm:block">
              NEXORA Workspace · {meta.section}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search projects, tasks, people..."
              aria-label="Search workspace"
              className="h-10 w-56 rounded-xl border border-border-light bg-soft-white pl-9 pr-3 text-[13px] text-slate-dark placeholder:text-slate-muted transition-all focus:w-64 focus:border-violet-royal focus:bg-white focus:outline-none lg:w-64 lg:focus:w-72"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Toggle search bar"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-light text-slate-muted transition-colors hover:bg-soft-white hover:text-slate-dark md:hidden"
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev)
                setProfileOpen(false)
              }}
              aria-label="Open notifications"
              aria-expanded={notifOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border-light bg-white text-slate-muted transition-colors hover:bg-soft-white hover:text-navy-midnight"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 ? (
                <span className="tabular-nums absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-royal px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div className="fixed left-3 right-3 top-[4.25rem] z-40 rounded-2xl border border-border-light bg-white shadow-[var(--shadow-dropdown)] sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-96">
                <div className="flex items-center justify-between border-b border-border-light px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-navy-midnight">Notifications</p>
                    <p className="text-[11px] text-slate-muted">
                      {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
                    </p>
                  </div>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-violet-royal hover:text-violet-hover"
                    >
                      Mark all read
                    </button>
                  ) : null}
                </div>

                <ul className="nexora-scrollbar max-h-72 divide-y divide-border-light/70 overflow-y-auto">
                  {notifications.slice(0, 6).map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => markNotificationRead(item.id, true)}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-soft-white ${
                          item.read ? 'opacity-75' : 'bg-violet-soft/35'
                        }`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            item.read ? 'bg-slate-300' : 'bg-violet-royal'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[13px] font-semibold text-slate-dark">
                              {item.title}
                            </p>
                            <span className="shrink-0 text-[10px] font-medium text-slate-muted">
                              {formatRelativeTime(item.timestamp)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-muted">
                            {item.message}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                  {notifications.length === 0 ? (
                    <li className="px-4 py-8 text-center text-xs text-slate-muted">
                      You are all caught up.
                    </li>
                  ) : null}
                </ul>

                <div className="border-t border-border-light px-4 py-2.5 text-center">
                  <Link
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-semibold text-violet-royal hover:text-violet-hover"
                  >
                    Open Notification Center
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          {/* Profile & Role Switcher Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev)
                setNotifOpen(false)
              }}
              aria-expanded={profileOpen}
              aria-label="Open profile and role switcher"
              className="flex min-h-10 items-center gap-2.5 rounded-xl border border-border-light bg-white py-1 pl-1 pr-2 transition-colors hover:bg-soft-white sm:pr-3"
            >
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-8 w-8 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-midnight text-xs font-bold text-white">
                  {getInitials(currentUser.name)}
                </div>
              )}
              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-[13px] font-semibold leading-tight text-navy-midnight">
                  {currentUser.name}
                </p>
                <p className="text-[10.5px] font-medium leading-tight text-slate-muted">
                  {currentUser.role}
                </p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-slate-muted sm:block" />
            </button>

            {profileOpen ? (
              <div className="fixed left-3 right-3 top-[4.25rem] z-40 rounded-2xl border border-border-light bg-white p-2 shadow-[var(--shadow-dropdown)] sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-72">
                <div className="border-b border-border-light px-3 pb-3 pt-2">
                  <p className="text-sm font-semibold text-navy-midnight">{currentUser.name}</p>
                  <p className="truncate text-xs text-slate-muted">{currentUser.email}</p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-violet-soft px-2.5 py-0.5 text-[10.5px] font-semibold text-violet-royal">
                    <Shield className="h-3 w-3" />
                    Demo Role: {activeRole}
                  </span>
                </div>

                <div className="border-b border-border-light py-1.5">
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-dark transition-colors hover:bg-soft-white"
                  >
                    <User className="h-4 w-4 text-slate-muted" />
                    My Profile & Password
                  </Link>
                </div>

                <div className="px-2 py-2">
                  <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-muted">
                    Switch Demo Role
                  </p>
                  <div className="space-y-0.5">
                    {Object.values(ROLES).map((roleKey) => {
                      const profile = ROLE_PROFILES[roleKey]
                      const selected = roleKey === activeRole
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          onClick={() => {
                            setActiveRole(roleKey)
                            setProfileOpen(false)
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition-colors ${
                            selected
                              ? 'bg-violet-soft text-violet-royal'
                              : 'text-slate-dark hover:bg-soft-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold">{profile.role}</p>
                            <p className="truncate text-[10.5px] text-slate-muted">
                              {profile.label}
                            </p>
                          </div>
                          {selected ? <Check className="h-4 w-4 shrink-0" /> : null}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="border-t border-border-light pt-1.5">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {mobileSearchOpen ? (
        <div className="border-b border-border-light bg-white px-4 py-2.5 shadow-sm md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" />
            <input
              type="search"
              autoFocus
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search projects, tasks, people..."
              aria-label="Search workspace"
              className="h-10 w-full rounded-xl border border-border-light bg-soft-white pl-9 pr-3 text-sm text-slate-dark placeholder:text-slate-muted focus:border-violet-royal focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      ) : null}
    </header>
  )
}
