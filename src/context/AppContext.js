import { createContext } from 'react'

/**
 * Shared React Context object for NEXORA global UI state.
 * Separated from AppProvider so Vite Fast Refresh works cleanly.
 */
export const AppContext = createContext(null)
