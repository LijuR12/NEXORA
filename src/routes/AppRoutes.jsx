import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { ProtectedRoute } from '../components/layout/ProtectedRoute'
import { ActivityLogsPage } from '../pages/activities/ActivityLogsPage'
import { AiAssistantPage } from '../pages/assistant/AiAssistantPage'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { LoginPage } from '../pages/auth/LoginPage'
import { ProfilePage } from '../pages/auth/ProfilePage'
import { RegisterPage } from '../pages/auth/RegisterPage'
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from '../pages/auth/VerifyEmailPage'
import { CustomerDetailPage } from '../pages/customers/CustomerDetailPage'
import { CustomersPage } from '../pages/customers/CustomersPage'
import { DashboardPage } from '../pages/dashboard/DashboardPage'
import { DepartmentDetailPage } from '../pages/departments/DepartmentDetailPage'
import { DepartmentsPage } from '../pages/departments/DepartmentsPage'
import { EmailsPage } from '../pages/emails/EmailsPage'
import { EmployeeDetailPage } from '../pages/employees/EmployeeDetailPage'
import { EmployeesPage } from '../pages/employees/EmployeesPage'
import { FinancePage } from '../pages/finance/FinancePage'
import { InvoiceDetailPage } from '../pages/finance/InvoiceDetailPage'
import { NotificationsPage } from '../pages/notifications/NotificationsPage'
import { ProjectDetailPage } from '../pages/projects/ProjectDetailPage'
import { ProjectsPage } from '../pages/projects/ProjectsPage'
import { ReportsPage } from '../pages/reports/ReportsPage'
import { SettingsPage } from '../pages/settings/SettingsPage'
import { TasksPage } from '../pages/tasks/TasksPage'

/**
 * Full NEXORA route configuration covering all 14 enterprise modules + auth pages.
 */
export function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Protected Workspace Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        <Route path="/employees" element={<EmployeesPage />} />
        <Route path="/employees/:id" element={<EmployeeDetailPage />} />

        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/departments/:id" element={<DepartmentDetailPage />} />

        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />

        <Route path="/tasks" element={<TasksPage />} />

        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />

        <Route path="/finance" element={<FinancePage />} />
        <Route path="/finance/:id" element={<InvoiceDetailPage />} />

        <Route path="/ai-assistant" element={<AiAssistantPage />} />
        <Route path="/email" element={<EmailsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/activity-logs" element={<ActivityLogsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
