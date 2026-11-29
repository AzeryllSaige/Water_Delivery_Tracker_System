import { Navigate } from 'react-router-dom'
import { useAuth, homeForRole } from '../context/AuthContext.jsx'

/** Blocks a page unless the user is logged in (and has one of the allowed roles). */
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="center-loading"><span className="spinner" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />
  return children
}
