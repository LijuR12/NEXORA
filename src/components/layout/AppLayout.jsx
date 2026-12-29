import { Outlet } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

/**
 * Main authenticated application shell.
 * Keeps the Sidebar and Navbar persistent while swapping page content inside <Outlet />.
 */
export function AppLayout() {
  const { sidebarCollapsed } = useApp()

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-soft-white text-slate-dark">
      <Sidebar />

      <div
        className={`flex min-h-screen min-w-0 flex-col transition-[padding-left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[78px]' : 'lg:pl-64'
        }`}
      >
        <Navbar />

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
