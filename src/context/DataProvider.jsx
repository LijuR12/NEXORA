import { useCallback, useEffect, useState } from 'react'
import {
  INITIAL_ACTIVITIES,
  INITIAL_CONVERSATIONS,
  INITIAL_CUSTOMERS,
  INITIAL_DEPARTMENTS,
  INITIAL_EMAILS,
  INITIAL_EMPLOYEES,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  INITIAL_TASKS,
} from '../data/seedData'
import {
  clearNexoraDataStorage,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from '../services/storageService'
import { generateId } from '../utils/formatters'
import { calculateInvoiceTotals } from '../utils/invoiceMath'
import { DataContext } from './DataContext'

/**
 * Centralized localStorage-backed state store for all NEXORA modules.
 * Separates demo data & CRUD business logic cleanly from UI page components.
 */
export function DataProvider({ children }) {
  const [employees, setEmployees] = useState(() =>
    loadFromStorage(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES)
  )
  const [departments, setDepartments] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS)
  )
  const [projects, setProjects] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS)
  )
  const [tasks, setTasks] = useState(() =>
    loadFromStorage(STORAGE_KEYS.TASKS, INITIAL_TASKS)
  )
  const [customers, setCustomers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS)
  )
  const [invoices, setInvoices] = useState(() =>
    loadFromStorage(STORAGE_KEYS.INVOICES, INITIAL_INVOICES)
  )
  const [emails, setEmails] = useState(() =>
    loadFromStorage(STORAGE_KEYS.EMAILS, INITIAL_EMAILS)
  )
  const [notifications, setNotifications] = useState(() =>
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS)
  )
  const [activities, setActivities] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES)
  )
  const [conversations, setConversations] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CONVERSATIONS, INITIAL_CONVERSATIONS)
  )
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS)
  )

  // Persist every slice automatically to localStorage
  useEffect(() => { saveToStorage(STORAGE_KEYS.EMPLOYEES, employees) }, [employees])
  useEffect(() => { saveToStorage(STORAGE_KEYS.DEPARTMENTS, departments) }, [departments])
  useEffect(() => { saveToStorage(STORAGE_KEYS.PROJECTS, projects) }, [projects])
  useEffect(() => { saveToStorage(STORAGE_KEYS.TASKS, tasks) }, [tasks])
  useEffect(() => { saveToStorage(STORAGE_KEYS.CUSTOMERS, customers) }, [customers])
  useEffect(() => { saveToStorage(STORAGE_KEYS.INVOICES, invoices) }, [invoices])
  useEffect(() => { saveToStorage(STORAGE_KEYS.EMAILS, emails) }, [emails])
  useEffect(() => { saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications) }, [notifications])
  useEffect(() => { saveToStorage(STORAGE_KEYS.ACTIVITIES, activities) }, [activities])
  useEffect(() => { saveToStorage(STORAGE_KEYS.CONVERSATIONS, conversations) }, [conversations])
  useEffect(() => { saveToStorage(STORAGE_KEYS.SETTINGS, settings) }, [settings])

  // Activity Log helper
  const logActivity = useCallback((category, action, user = 'Workspace User', role = 'ADMIN') => {
    const entry = {
      id: generateId('ACT'),
      user,
      role,
      category,
      action,
      timestamp: new Date().toISOString(),
    }
    setActivities((prev) => [entry, ...prev].slice(0, 100))
  }, [])

  // Notification helper
  const addNotification = useCallback((title, message, category = 'System') => {
    const item = {
      id: generateId('NTF'),
      title,
      message,
      category,
      timestamp: new Date().toISOString(),
      read: false,
    }
    setNotifications((prev) => [item, ...prev].slice(0, 50))
  }, [])

  // --- EMPLOYEES ---
  const addEmployee = useCallback((payload, actor) => {
    const newEmp = {
      ...payload,
      id: payload.id || generateId('EMP'),
      status: payload.status || 'Active',
    }
    setEmployees((prev) => [newEmp, ...prev])
    logActivity('Employee', `Added employee ${newEmp.name} (${newEmp.department})`, actor?.name, actor?.role)
    addNotification('Employee added', `${newEmp.name} joined ${newEmp.department}.`, 'HR')
    return newEmp
  }, [logActivity, addNotification])

  const updateEmployee = useCallback((id, updates, actor) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)))
    logActivity('Employee', `Updated employee record ${updates.name || id}`, actor?.name, actor?.role)
  }, [logActivity])

  const deleteEmployee = useCallback((id, name, actor) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id))
    logActivity('Employee', `Removed employee ${name || id}`, actor?.name, actor?.role)
  }, [logActivity])

  // --- DEPARTMENTS ---
  const addDepartment = useCallback((payload, actor) => {
    const dept = { ...payload, id: generateId('DEP'), status: payload.status || 'Active' }
    setDepartments((prev) => [dept, ...prev])
    logActivity('System', `Created department ${dept.name}`, actor?.name, actor?.role)
    return dept
  }, [logActivity])

  const updateDepartment = useCallback((id, updates, actor) => {
    setDepartments((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)))
    logActivity('System', `Updated department ${updates.name || id}`, actor?.name, actor?.role)
  }, [logActivity])

  const deleteDepartment = useCallback((id, name, actor) => {
    setDepartments((prev) => prev.filter((d) => d.id !== id))
    logActivity('System', `Deleted department ${name || id}`, actor?.name, actor?.role)
  }, [logActivity])

  // --- PROJECTS ---
  const addProject = useCallback((payload, actor) => {
    const proj = {
      ...payload,
      id: generateId('PRJ'),
      progress: Number(payload.progress) || 0,
      budget: Number(payload.budget) || 0,
      teamMembers: payload.teamMembers || [],
    }
    setProjects((prev) => [proj, ...prev])
    logActivity('Project', `Created project "${proj.name}"`, actor?.name, actor?.role)
    addNotification('New project created', `${proj.name} assigned to ${proj.manager}.`, 'Project')
    return proj
  }, [logActivity, addNotification])

  const updateProject = useCallback((id, updates, actor) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              progress: updates.progress !== undefined ? Number(updates.progress) : p.progress,
              budget: updates.budget !== undefined ? Number(updates.budget) : p.budget,
            }
          : p
      )
    )
    logActivity('Project', `Updated project "${updates.name || id}"`, actor?.name, actor?.role)
  }, [logActivity])

  const deleteProject = useCallback((id, name, actor) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    logActivity('Project', `Deleted project "${name || id}"`, actor?.name, actor?.role)
  }, [logActivity])

  // --- TASKS ---
  const addTask = useCallback((payload, actor) => {
    const task = { ...payload, id: generateId('TSK') }
    setTasks((prev) => [task, ...prev])
    logActivity('Task', `Created task "${task.title}" (${task.priority})`, actor?.name, actor?.role)
    addNotification('Task created', `"${task.title}" is now in ${task.status}.`, 'Task')
    return task
  }, [logActivity, addNotification])

  const updateTask = useCallback((id, updates, actor) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)))
    const statusText = updates.status ? ` → ${updates.status}` : ''
    logActivity('Task', `Updated task "${updates.title || id}"${statusText}`, actor?.name, actor?.role)
  }, [logActivity])

  const deleteTask = useCallback((id, title, actor) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    logActivity('Task', `Deleted task "${title || id}"`, actor?.name, actor?.role)
  }, [logActivity])

  // --- CUSTOMERS (CRM) ---
  const addCustomer = useCallback((payload, actor) => {
    const customer = { ...payload, id: generateId('CUS') }
    setCustomers((prev) => [customer, ...prev])
    logActivity('System', `Added CRM customer ${customer.companyName}`, actor?.name, actor?.role)
    return customer
  }, [logActivity])

  const updateCustomer = useCallback((id, updates, actor) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)))
    logActivity('System', `Updated CRM customer ${updates.companyName || id}`, actor?.name, actor?.role)
  }, [logActivity])

  const deleteCustomer = useCallback((id, name, actor) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id))
    logActivity('System', `Deleted customer ${name || id}`, actor?.name, actor?.role)
  }, [logActivity])

  // --- INVOICES ---
  const addInvoice = useCallback((payload, actor) => {
    const totals = calculateInvoiceTotals(payload)
    const invNum = payload.invoiceNumber || `INV-2026-${Math.floor(150 + Math.random() * 849)}`
    const invoice = {
      ...payload,
      ...totals,
      id: invNum,
      invoiceNumber: invNum,
      currency: payload.currency || settings.currency || 'AED',
      status: payload.status || 'Unpaid',
      payments:
        payload.status === 'Paid'
          ? [
              {
                id: generateId('PAY'),
                date: new Date().toISOString().slice(0, 10),
                amount: totals.grandTotal,
                method: 'Bank Transfer',
                reference: generateId('TRX'),
              },
            ]
          : [],
    }
    setInvoices((prev) => [invoice, ...prev])
    logActivity('Invoice', `Created invoice ${invoice.invoiceNumber} (${invoice.currency} ${invoice.grandTotal})`, actor?.name, actor?.role)
    addNotification('Invoice created', `${invoice.invoiceNumber} issued for ${invoice.customerName}.`, 'Finance')
    return invoice
  }, [logActivity, addNotification, settings.currency])

  const updateInvoice = useCallback((id, updates, actor) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv
        const merged = { ...inv, ...updates }
        const totals = calculateInvoiceTotals(merged)
        return { ...merged, ...totals }
      })
    )
    logActivity('Invoice', `Updated invoice ${id}`, actor?.name, actor?.role)
  }, [logActivity])

  const toggleInvoiceStatus = useCallback((id, nextStatus, actor) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv
        const payments =
          nextStatus === 'Paid'
            ? [
                {
                  id: generateId('PAY'),
                  date: new Date().toISOString().slice(0, 10),
                  amount: inv.grandTotal,
                  method: 'Bank Transfer',
                  reference: generateId('TRX'),
                },
                ...(inv.payments || []),
              ]
            : inv.payments || []
        return { ...inv, status: nextStatus, payments }
      })
    )
    logActivity('Invoice', `Marked invoice ${id} as ${nextStatus}`, actor?.name, actor?.role)
    addNotification(
      nextStatus === 'Paid' ? 'Payment recorded' : 'Invoice status updated',
      `Invoice ${id} is now marked as ${nextStatus}.`,
      'Finance'
    )
  }, [logActivity, addNotification])

  const deleteInvoice = useCallback((id, actor) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id))
    logActivity('Invoice', `Deleted invoice ${id}`, actor?.name, actor?.role)
  }, [logActivity])

  // --- EMAILS ---
  const sendEmail = useCallback((payload, actor) => {
    const email = {
      id: generateId('EML'),
      folder: payload.folder || 'sent',
      from: actor?.email || 'admin@nexora.ae',
      to: payload.to,
      subject: payload.subject,
      body: payload.body,
      category: payload.category || 'General',
      timestamp: new Date().toISOString(),
      read: true,
      starred: false,
    }
    setEmails((prev) => [email, ...prev])
    if (email.folder === 'sent') {
      logActivity('System', `Simulated email sent to ${email.to}: "${email.subject}"`, actor?.name, actor?.role)
    }
    return email
  }, [logActivity])

  const toggleEmailRead = useCallback((id) => {
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, read: !e.read } : e)))
  }, [])

  const toggleEmailStar = useCallback((id) => {
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, starred: !e.starred } : e)))
  }, [])

  const deleteEmail = useCallback((id) => {
    setEmails((prev) => prev.filter((e) => e.id !== id))
  }, [])

  // --- NOTIFICATIONS ---
  const markNotificationRead = useCallback((id, read = true) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read } : n)))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const deleteNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  // --- SETTINGS ---
  const updateSettings = useCallback((updates, actor) => {
    setSettings((prev) => ({ ...prev, ...updates }))
    logActivity('System', 'Updated system settings & preferences', actor?.name, actor?.role)
  }, [logActivity])

  const resetSettings = useCallback((actor) => {
    setSettings(INITIAL_SETTINGS)
    logActivity('System', 'Reset system settings to defaults', actor?.name, actor?.role)
  }, [logActivity])

  // --- FULL DEMO DATA RESET ---
  const resetAllDemoData = useCallback(() => {
    clearNexoraDataStorage(false)
    setEmployees(INITIAL_EMPLOYEES)
    setDepartments(INITIAL_DEPARTMENTS)
    setProjects(INITIAL_PROJECTS)
    setTasks(INITIAL_TASKS)
    setCustomers(INITIAL_CUSTOMERS)
    setInvoices(INITIAL_INVOICES)
    setEmails(INITIAL_EMAILS)
    setNotifications(INITIAL_NOTIFICATIONS)
    setActivities(INITIAL_ACTIVITIES)
    setConversations(INITIAL_CONVERSATIONS)
    setSettings(INITIAL_SETTINGS)
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const value = {
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    departments,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    projects,
    addProject,
    updateProject,
    deleteProject,
    tasks,
    addTask,
    updateTask,
    deleteTask,
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    invoices,
    addInvoice,
    updateInvoice,
    toggleInvoiceStatus,
    deleteInvoice,
    emails,
    sendEmail,
    toggleEmailRead,
    toggleEmailStar,
    deleteEmail,
    notifications,
    unreadCount,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
    activities,
    logActivity,
    conversations,
    setConversations,
    settings,
    updateSettings,
    resetSettings,
    resetAllDemoData,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
