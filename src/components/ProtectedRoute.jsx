import { Navigate, useLocation } from 'react-router-dom'
import { isAdminVerifiedSession } from '../auth/adminSession'

function ProtectedRoute({ children }) {
  const location = useLocation()

  if (!isAdminVerifiedSession()) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
