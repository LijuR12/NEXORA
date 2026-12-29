/**
 * Safe localStorage wrapper for NEXORA frontend persistence.
 * Handles missing APIs, invalid JSON, and storage quota errors gracefully.
 */

const PREFIX = 'nexora_'

export const STORAGE_KEYS = {
  AUTH_USER: `${PREFIX}auth_user`,
  USERS: `${PREFIX}users`,
  EMPLOYEES: `${PREFIX}employees`,
  DEPARTMENTS: `${PREFIX}departments`,
  PROJECTS: `${PREFIX}projects`,
  TASKS: `${PREFIX}tasks`,
  CUSTOMERS: `${PREFIX}customers`,
  INVOICES: `${PREFIX}invoices`,
  EMAILS: `${PREFIX}emails`,
  NOTIFICATIONS: `${PREFIX}notifications`,
  ACTIVITIES: `${PREFIX}activities`,
  CONVERSATIONS: `${PREFIX}conversations`,
  SETTINGS: `${PREFIX}settings`,
}

export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null || raw === undefined) return fallback
    const parsed = JSON.parse(raw)
    return parsed === null || parsed === undefined ? fallback : parsed
  } catch (error) {
    console.warn(`Failed to read localStorage key "${key}":`, error)
    return fallback
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn(`Failed to save localStorage key "${key}":`, error)
    return false
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    console.warn(`Failed to remove localStorage key "${key}":`, error)
  }
}

export function clearNexoraDataStorage(includeAuth = false) {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      if (!includeAuth && key === STORAGE_KEYS.AUTH_USER) return
      window.localStorage.removeItem(key)
    })
  } catch (error) {
    console.warn('Failed to clear NEXORA localStorage keys:', error)
  }
}
