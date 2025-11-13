import { Navigate, useLocation } from 'react-router-dom'
import { Spin } from 'antd'
import { useAppSelector } from '../hooks/useRedux'
import ProtectedRoute from './ProtectedRoute'

type Props = {
  children: React.ReactNode
}

export default function AdminRoute({ children }: Props) {
  const location = useLocation()
  const { user, status } = useAppSelector((s) => s.auth)

  // Show loading while auth is being determined
  if (status === 'loading') {
    return (
      <div className="flex h-full min-h-[50vh] items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  // Check if user is admin
  const isAdmin = user?.role === 'admin'

  return (
    <ProtectedRoute>
      {isAdmin ? (
        children
      ) : (
        <Navigate
          to="/dashboard"
          replace
          state={{ from: location, message: 'Admin access required' }}
        />
      )}
    </ProtectedRoute>
  )
}
