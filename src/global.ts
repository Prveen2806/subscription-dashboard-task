export type UserRole = 'user' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

// Backend schema: subscriptions: id, user_id, plan_id, start_date, end_date, status
export interface Subscription {
  id: string
  user_id?: string // Backend field
  plan_id: string // Backend field (maps to planId for frontend)
  planId: string // Frontend alias
  planName: string // Computed from plan
  start_date?: string // Backend field (ISO date)
  end_date?: string // Backend field (ISO date)
  status: 'active' | 'expired' | 'none'
  renewAt?: string // Frontend computed from end_date
}