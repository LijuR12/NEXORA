import { useContext } from 'react'
import { AppContext } from '../context/AppContext'

/**
 * Custom hook for reading NEXORA global UI state safely.
 */
export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used inside an AppProvider')
  }
  return context
}
