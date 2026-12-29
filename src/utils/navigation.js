import {
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  CheckSquare,
  Handshake,
  Wallet,
  Sparkles,
  Mail,
  Bell,
  BarChart3,
  ShieldCheck,
  Settings,
} from 'lucide-react'

/**
 * Application user roles matching the future Spring Boot RBAC model.
 * IMPORTANT: Frontend visibility only improves UX. Real authorization
 * MUST be enforced on the backend API using Spring Security + JWT.
 */
export const ROLES = {
  ADMIN: 'ADMIN',
  HR: 'HR',
  MANAGER: 'MANAGER',
  EMPLOYEE: 'EMPLOYEE',
  FINANCE: 'FINANCE',
}

export const ROLE_PROFILES = {
  [ROLES.ADMIN]: {
    role: ROLES.ADMIN,
    label: 'Administrator',
    name: 'Tariq Al Hashimi',
    email: 'tariq.hashimi@nexora.ae',
    department: 'Executive Operations',
    description: 'Full system management across all 14 modules.',
  },
  [ROLES.HR]: {
    role: ROLES.HR,
    label: 'HR Director',
    name: 'Amina Al Mansoor',
    email: 'amina.mansoor@nexora.ae',
    department: 'Human Resources',
    description: 'Employee lifecycle and department management.',
  },
  [ROLES.MANAGER]: {
    role: ROLES.MANAGER,
    label: 'Project Manager',
    name: 'Daniel George',
    email: 'daniel.george@nexora.ae',
    department: 'Delivery & PMO',
    description: 'Projects, milestones, teams, and task execution.',
  },
  [ROLES.EMPLOYEE]: {
    role: ROLES.EMPLOYEE,
    label: 'Software Engineer',
    name: 'Lina Haddad',
    email: 'lina.haddad@nexora.ae',
    department: 'Engineering',
    description: 'Own profile, assigned tasks, and notifications.',
  },
  [ROLES.FINANCE]: {
    role: ROLES.FINANCE,
    label: 'Finance Lead',
    name: 'Rohan Nair',
    email: 'rohan.nair@nexora.ae',
    department: 'Finance & Billing',
    description: 'Invoices, collections, and financial reporting.',
  },
}

/**
 * Sidebar navigation structure organized into 3 enterprise sections.
 * `allowedRoles` controls which roles see the menu item in the UI.
 */
export const NAV_SECTIONS = [
  {
    title: 'MAIN MENU',
    items: [
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        stage: 1,
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE, ROLES.FINANCE],
        description: 'Executive overview of company KPIs, revenue, projects, and deadlines.',
      },
      {
        label: 'Employees',
        path: '/employees',
        icon: Users,
        stage: 2,
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER],
        description: 'Employee directory, onboarding profiles, job titles, and employment status.',
      },
      {
        label: 'Departments',
        path: '/departments',
        icon: Building2,
        stage: 2,
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER],
        description: 'Organizational units, assigned managers, headcount, and performance.',
      },
      {
        label: 'Projects',
        path: '/projects',
        icon: FolderKanban,
        stage: 3,
        allowedRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.EMPLOYEE],
        description: 'Active engagements, budgets, teams, deadlines, and progress tracking.',
      },
      {
        label: 'Tasks',
        path: '/tasks',
        icon: CheckSquare,
        stage: 3,
        allowedRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.EMPLOYEE],
        description: 'Task assignments, priorities, statuses, and overdue monitoring.',
      },
      {
        label: 'Customers',
        path: '/customers',
        icon: Handshake,
        stage: 3,
        allowedRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE],
        description: 'Enterprise CRM accounts, contacts, linked projects, and notes.',
      },
    ],
  },
  {
    title: 'BUSINESS MANAGEMENT',
    items: [
      {
        label: 'Finance',
        path: '/finance',
        icon: Wallet,
        stage: 4,
        allowedRoles: [ROLES.ADMIN, ROLES.FINANCE],
        description: 'Invoicing, AED/multi-currency billing, tax totals, and payment tracking.',
      },
      {
        label: 'AI Assistant',
        path: '/ai-assistant',
        icon: Sparkles,
        stage: 5,
        badge: 'AI',
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE, ROLES.FINANCE],
        description: 'Gemini-powered operational assistant routed securely through Spring Boot.',
      },
      {
        label: 'Email',
        path: '/email',
        icon: Mail,
        stage: 4,
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.FINANCE],
        description: 'Inbox, sent history, compose workflow, and customer communication log.',
      },
      {
        label: 'Notifications',
        path: '/notifications',
        icon: Bell,
        stage: 4,
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE, ROLES.FINANCE],
        description: 'Real-time alerts for tasks, project milestones, invoices, and payments.',
      },
      {
        label: 'Reports',
        path: '/reports',
        icon: BarChart3,
        stage: 5,
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.FINANCE],
        description: 'Revenue, HR, project, task, and invoice analytics with export controls.',
      },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      {
        label: 'Activity Logs',
        path: '/activity-logs',
        icon: ShieldCheck,
        stage: 5,
        allowedRoles: [ROLES.ADMIN],
        description: 'Audit trail covering logins, failed attempts, and record modifications.',
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        stage: 5,
        allowedRoles: [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE, ROLES.FINANCE],
        description: 'Company profile, roles, permissions, notifications, and security settings.',
      },
    ],
  },
]

/**
 * Helper to look up navigation metadata (title, description, stage) for the current path.
 */
export function getRouteMeta(pathname) {
  if (pathname === '/profile') {
    return {
      label: 'My Profile',
      path: '/profile',
      section: 'ACCOUNT',
      description: 'Manage your profile details, avatar preview, and password.',
    }
  }
  for (const section of NAV_SECTIONS) {
    const match = section.items.find(
      (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
    )
    if (match) {
      return { ...match, section: section.title }
    }
  }
  return {
    label: 'Dashboard',
    path: '/dashboard',
    stage: 1,
    section: 'MAIN MENU',
    description: 'Executive overview of company operations.',
  }
}

/**
 * Returns sidebar sections filtered for the currently previewed role.
 */
export function getVisibleNavSections(role) {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => item.allowedRoles.includes(role)),
  })).filter((section) => section.items.length > 0)
}
