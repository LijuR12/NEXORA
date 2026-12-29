import { useCallback, useEffect, useState } from 'react'
import { DEMO_USERS } from '../data/seedData'
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from '../services/storageService'
import { generateId } from '../utils/formatters'
import { AppContext } from './AppContext'

/**
 * AppProvider manages:
 * - Demo authentication session persisted in localStorage (NOT real backend security)
 * - User directory for login/register/profile/password simulation
 * - Sidebar collapsed rail & mobile drawer state
 * - Global navbar search term
 */
export function AppProvider({ children }) {
  const [users, setUsers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.USERS, DEMO_USERS)
  )
  const [authUser, setAuthUser] = useState(() => {
    const stored = loadFromStorage(STORAGE_KEYS.AUTH_USER, undefined)
    if (stored === false) return null
    return stored || DEMO_USERS[0]
  })
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.USERS, users)
  }, [users])

  useEffect(() => {
    if (authUser) {
      saveToStorage(STORAGE_KEYS.AUTH_USER, authUser)
    } else {
      saveToStorage(STORAGE_KEYS.AUTH_USER, false)
    }
  }, [authUser])

  const isAuthenticated = Boolean(authUser)
  const activeRole = authUser?.role || 'EMPLOYEE'
  const currentUser = authUser || DEMO_USERS[0]

  const login = useCallback(
    (email, password) => {
      const normalized = String(email || '').trim().toLowerCase()
      const match = users.find((u) => u.email.toLowerCase() === normalized)
      if (!match) {
        return { ok: false, error: 'No demo account found with that email.' }
      }
      if (match.password !== password) {
        return { ok: false, error: 'Incorrect password. Demo password is Password@123.' }
      }
      setAuthUser(match)
      return { ok: true, user: match }
    },
    [users]
  )

  const register = useCallback(
    ({ name, email, password, role = 'EMPLOYEE', department = 'Engineering' }) => {
      const normalized = String(email || '').trim().toLowerCase()
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' }
      }
      const newUser = {
        id: generateId('USR'),
        name: name.trim(),
        email: normalized,
        password,
        role,
        jobTitle: role === 'ADMIN' ? 'Administrator' : 'Team Member',
        department,
        phone: '+971 50 000 0000',
        location: 'Dubai, UAE',
        avatar: '',
        status: 'Active',
        emailVerified: false,
        bio: 'NEXORA workspace member.',
      }
      setUsers((prev) => [...prev, newUser])
      setAuthUser(newUser)
      return { ok: true, user: newUser }
    },
    [users]
  )

  const logout = useCallback(() => {
    setAuthUser(null)
    setMobileSidebarOpen(false)
    setGlobalSearch('')
  }, [])

  const updateProfile = useCallback(
    (updates) => {
      if (!authUser) return
      const updated = { ...authUser, ...updates }
      setAuthUser(updated)
      setUsers((prev) => prev.map((u) => (u.id === authUser.id ? updated : u)))
    },
    [authUser]
  )

  const changePassword = useCallback(
    (currentPassword, newPassword) => {
      if (!authUser) return { ok: false, error: 'Not signed in.' }
      if (authUser.password !== currentPassword) {
        return { ok: false, error: 'Current password does not match.' }
      }
      const updated = { ...authUser, password: newPassword }
      setAuthUser(updated)
      setUsers((prev) => prev.map((u) => (u.id === authUser.id ? updated : u)))
      return { ok: true }
    },
    [authUser]
  )

  // Convenience role switcher for live UI preview in the Navbar dropdown
  const setActiveRole = useCallback(
    (roleKey) => {
      const target = users.find((u) => u.role === roleKey)
      if (target) {
        setAuthUser(target)
      }
    },
    [users]
  )

  const toggleSidebarCollapsed = () => setSidebarCollapsed((prev) => !prev)
  const openMobileSidebar = () => setMobileSidebarOpen(true)
  const closeMobileSidebar = () => setMobileSidebarOpen(false)

  const value = {
    users,
    authUser,
    isAuthenticated,
    currentUser,
    activeRole,
    setActiveRole,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    openMobileSidebar,
    closeMobileSidebar,
    globalSearch,
    setGlobalSearch,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
