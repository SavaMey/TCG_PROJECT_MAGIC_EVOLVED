import { Navigate, useLocation } from 'react-router-dom'
import { getSession } from '../services/api'

export default function RoleRoute({ roles, children }) {
  const session = getSession()
  const { pathname } = useLocation()

  if (!session) {
    return <Navigate to="/login" state={{ desde: pathname }} replace />
  }

  if (session.invitado) {
    if (roles.includes('INVITADO')) {
      return children
    }

    return <Navigate to="/login" state={{ desde: pathname }} replace />
  }

  if (!roles.includes(session.rol)) {
    return (
      <Navigate
        to={session.rol === 'VENDEDOR' ? '/gestion' : '/home'}
        replace
      />
    )
  }

  return children
}