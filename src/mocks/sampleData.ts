import type { Subscription, User } from '../global'

// Backend schema: plans: id, name, price, features[], duration (in days)
export const samplePlans = [
  {
    id: 'plan_basic',
    name: 'Basic',
    price: 9,
    duration: 30, // 30 days (monthly)
    features: ['Streamlined billing', 'Email support', 'Basic analytics'],
  },
  {
    id: 'plan_pro',
    name: 'Pro',
    price: 19,
    duration: 30, // 30 days (monthly)
    features: ['Advanced analytics', 'Priority support', 'Custom branding', 'API access'],
  },
  {
    id: 'plan_enterprise',
    name: 'Enterprise',
    price: 49,
    duration: 30, // 30 days (monthly)
    features: ['Dedicated CSM', 'SLA-backed uptime', 'Security reviews', 'White-label options'],
  },
  {
    id: 'plan_yearly',
    name: 'Pro Annual',
    price: 190,
    duration: 365, // 365 days (yearly)
    features: ['All Pro features', '2 months free', 'Priority onboarding', 'Annual discount'],
  },
]

// Backend schema: subscriptions: id, user_id, plan_id, start_date, end_date, status
const now = new Date()
const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days from now

export const sampleSubscription: Subscription = {
  id: 'sub_123456',
  user_id: 'user_demo',
  plan_id: 'plan_pro',
  planId: 'plan_pro', // Frontend alias
  planName: 'Pro',
  start_date: now.toISOString(),
  end_date: endDate.toISOString(),
  status: 'active',
  renewAt: endDate.toISOString(), // Frontend computed
}

export const sampleAdminSubscriptions = [
  {
    id: 'sub_user_1',
    userEmail: 'alex@example.com',
    planName: 'Basic',
    status: 'active' as const,
  },
  {
    id: 'sub_user_2',
    userEmail: 'jordan@example.com',
    planName: 'Pro',
    status: 'expired' as const,
  },
  {
    id: 'sub_user_3',
    userEmail: 'sam@example.com',
    planName: 'Enterprise',
    status: 'active' as const,
  },
]

export const sampleUser: User = {
  id: 'user_demo',
  name: 'Demo User',
  email: 'demo@subscriptions.app',
  role: 'user',
}

export const sampleAdminUser: User = {
  id: 'admin_demo',
  name: 'Demo Admin',
  email: 'admin@subscriptions.app',
  role: 'admin',
}

export const sampleAuthTokens = {
  accessToken: 'sample_access_token',
  refreshToken: 'sample_refresh_token',
}

