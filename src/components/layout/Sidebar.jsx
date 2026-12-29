import { useEffect } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { useData } from '../../hooks/useData'
import { getInitials } from '../../utils/formatters'
import { getVisibleNavSections } from '../../utils/navigation'

function NexoraLogo({ collapsed, companyLogo, companyName }) {
  return (
    <div className="flex items-center gap-3 overflow-hidden">
      {companyLogo ? (
        <img
          src={companyLogo}
          alt={companyName || 'NEXORA'}
          className="h-9 w-9 shrink-0 rounded-xl bg-white object-cover ring-1 ring-white/15"
        />
      ) : (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-royal text-white shadow-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 19V5L13.5 19V5"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="18.5" cy="6.5" r="2.2" fill="#14B8A6" />
          </svg>
        </div>
      )}
      {!collapsed && (
        <div className="min-w-0">
          <div className="truncate text-[15px] font-bold tracking-[0.08em] text-white">
            NEXORA
          </div>
          <div className="truncate text-[10px] font-medium tracking-wider text-slate-400">
            OPERATIONS OS
          </div>
        </div>
      )}
    </div>
  )
}

function SidebarContent({ collapsed, onNavigate, onCloseMobile, onToggleCollapse }) {
  const { activeRole, currentUser } = useApp()
  const { unreadCount, settings } = useData()
  const visibleSections = getVisibleNavSections(activeRole)

  return (
    <div className="flex h-full flex-col bg-navy-midnight text-slate-200">
      {/* Top Brand Header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link to="/dashboard" onClick={onNavigate} className="min-w-0">
          <NexoraLogo
            collapsed={collapsed}
            companyLogo={settings?.companyLogo}
            companyName={settings?.companyName}
          />
        </Link>

        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        ) : null}

        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {onToggleCollapse && collapsed ? (
        <div className="hidden justify-center border-b border-white/10 py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Navigation Sections (compact vertical rhythm so all 13 links fit cleanly on mobile) */}
      <nav
        aria-label="Main navigation"
        className="nexora-scrollbar flex-1 space-y-3.5 overflow-y-auto px-3 py-3"
      >
        {visibleSections.map((section) => (
          <div key={section.title}>
            {!collapsed ? (
              <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-[0.12em] text-slate-400">
                {section.title}
              </p>
            ) : (
              <div className="mx-auto mb-1.5 h-px w-6 bg-white/10" aria-hidden="true" />
            )}

            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon
                const showUnreadDot = item.path === '/notifications' && unreadCount > 0

                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group relative flex min-h-9 items-center rounded-xl text-[13px] font-medium transition-all duration-150 ${
                          collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                        } ${
                          isActive
                            ? 'bg-navy-deep text-white shadow-xs'
                            : 'text-slate-300/90 hover:bg-white/6 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive ? (
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-violet-royal"
                            />
                          ) : null}

                          <Icon
                            className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                              isActive
                                ? 'text-violet-royal'
                                : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                            strokeWidth={1.9}
                          />

                          {!collapsed ? (
                            <span className="flex-1 truncate">{item.label}</span>
                          ) : null}

                          {!collapsed && item.badge === 'AI' ? (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-violet-royal/20 px-1.5 py-0.5 text-[10px] font-semibold text-violet-200">
                              <Sparkles className="h-2.5 w-2.5" />
                              AI
                            </span>
                          ) : null}

                          {!collapsed && showUnreadDot ? (
                            <span className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-accent px-1.5 text-[10px] font-bold text-navy-midnight">
                              {unreadCount}
                            </span>
                          ) : null}

                          {collapsed && showUnreadDot ? (
                            <span
                              aria-label={`${unreadCount} unread notifications`}
                              className="absolute right-2.5 top-1.5 h-2 w-2 rounded-full bg-teal-accent"
                            />
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom User Profile Link */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <Link
          to="/profile"
          onClick={onNavigate}
          className={`flex items-center rounded-xl bg-white/5 p-2 transition-colors hover:bg-white/10 ${
            collapsed ? 'justify-center' : 'gap-3'
          }`}
        >
          {currentUser.avatar ? (
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-deep text-xs font-bold text-teal-accent ring-1 ring-white/10">
              {getInitials(currentUser.name)}
            </div>
          )}
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">
                {currentUser.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {currentUser.role} · {currentUser.department}
              </p>
            </div>
          ) : null}
        </Link>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebarCollapsed, mobileSidebarOpen, closeMobileSidebar } =
    useApp()

  useEffect(() => {
    if (!mobileSidebarOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeMobileSidebar()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileSidebarOpen, closeMobileSidebar])

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-white/5 transition-[width] duration-200 ease-out lg:block ${
          sidebarCollapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        <SidebarContent
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapsed}
        />
      </aside>

      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileSidebarOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileSidebarOpen}
      >
        <div
          onClick={closeMobileSidebar}
          className={`fixed inset-0 bg-navy-midnight/55 backdrop-blur-[2px] transition-opacity duration-200 ${
            mobileSidebarOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <aside
          className={`fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col shadow-2xl transition-transform duration-200 ease-out ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <SidebarContent
            collapsed={false}
            onNavigate={closeMobileSidebar}
            onCloseMobile={closeMobileSidebar}
          />
        </aside>
      </div>
    </>
  )
}
