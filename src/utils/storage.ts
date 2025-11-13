const ACCESS_TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'
const USER_KEY = 'user'
const CURRENT_PLAN_KEY = 'current_plan'

export function setTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function setUser(user: unknown) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getUser<T>(): T | null {
  const raw = localStorage.getItem(USER_KEY)
  return raw ? (JSON.parse(raw) as T) : null
}

export function clearUser() {
  localStorage.removeItem(USER_KEY)
}

export function setCurrentPlan(planId: string) {
  localStorage.setItem(CURRENT_PLAN_KEY, planId)
}

export function getCurrentPlan(): string | null {
  return localStorage.getItem(CURRENT_PLAN_KEY)
}

export function clearCurrentPlan() {
  localStorage.removeItem(CURRENT_PLAN_KEY)
}