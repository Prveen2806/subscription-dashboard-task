import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from '../layout/AppLayout'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'
import { appRoutes } from '../config/routes'
import { useAppDispatch, useAppSelector } from '../hooks/useRedux'
import { fetchProfile, refreshTokenThunk } from '../store/slices/authSlice'

export default function AppRouter() {
  const dispatch = useAppDispatch()
  const { accessToken, refreshToken } = useAppSelector((s) => s.auth)

  useEffect(() => {
    if (!accessToken && refreshToken) {
      dispatch(refreshTokenThunk({ refreshToken }))
    }
  }, [accessToken, refreshToken, dispatch])

  useEffect(() => {
    if (accessToken) {
      dispatch(fetchProfile())
    }
  }, [accessToken, dispatch])

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/plans" replace />} />
      {appRoutes.map((route) => {
        let element = route.element

        if (route.useLayout) {
          element = <AppLayout>{element}</AppLayout>
        }

        if (route.guard === 'admin') {
          element = <AdminRoute>{element}</AdminRoute>
        } else if (route.guard === 'protected') {
          element = <ProtectedRoute>{element}</ProtectedRoute>
        }

        return <Route key={route.path} path={route.path} element={element} />
      })}
      <Route path="*" element={<Navigate to="/plans" replace />} />
    </Routes>
  )
}