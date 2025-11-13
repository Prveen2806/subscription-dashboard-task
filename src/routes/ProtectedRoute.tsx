import { Navigate, useLocation } from 'react-router-dom'
import { Spin } from 'antd'
import { useAppSelector } from '../hooks/useRedux'

type Props = {
  children: React.ReactNode
}

export default function ProtectedRoute({ children }: Props) {
  const location = useLocation()
  const { accessToken, refreshToken, status } = useAppSelector((s) => s.auth)

  const isAuthenticating = status === 'loading' && !!refreshToken

  if (isAuthenticating) {
    return (
      <div className="flex h-full min-h-[50vh] items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}

