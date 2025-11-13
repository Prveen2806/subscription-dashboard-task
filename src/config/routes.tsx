import type { ReactElement } from 'react'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Plans from '../pages/Plans'
import Dashboard from '../pages/Dashboard'
import AdminSubscriptions from '../pages/AdminSubscriptions'

export type RouteGuard = 'protected' | 'admin'

export type AppRoute = {
  path: string
  element: ReactElement
  guard?: RouteGuard
  useLayout?: boolean
}

export const appRoutes: AppRoute[] = [
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/plans',
    element: <Plans />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
    guard: 'protected',
    useLayout: true,
  },
  {
    path: '/admin/subscriptions',
    element: <AdminSubscriptions />,
    guard: 'admin',
    useLayout: true,
  },
]

