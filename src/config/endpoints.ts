export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api'

export const endpoints = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
  },
  plans: '/plans',
  subscriptions: {
    subscribe: (planId: string) => `/subscribe/${planId}`,
    mySubscription: '/my-subscription',
    admin: '/admin/subscriptions',
  },
}

