import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'

/**
 * Frontend route guard that redirects unauthenticated visitors to /login.
 * NOTE: Real security & authorization must be enforced on the backend API.
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
