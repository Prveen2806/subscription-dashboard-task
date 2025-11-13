
import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from 'axios'
import { store } from '../store'
import { logout, setTokens } from '../store/slices/authSlice'
import { API_BASE_URL, endpoints } from '../config/endpoints'

type ApiResponse<T> = { data: T }

let isRefreshing = false
let pendingRequests: Array<(token: string | null) => void> = []

const instance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

function applyAuthHeader(config: AxiosRequestConfig, token: string) {
  if (config.headers) {
    const headers = config.headers as typeof config.headers & { set?: (key: string, value: string) => void }
    if (typeof headers.set === 'function') {
      headers.set('Authorization', `Bearer ${token}`)
    } else {
      ;(headers as Record<string, unknown>).Authorization = `Bearer ${token}`
    }
  } else {
    config.headers = { Authorization: `Bearer ${token}` }
  }
}

instance.interceptors.request.use((config) => {
  const { accessToken } = store.getState().auth

  if (accessToken) {
    applyAuthHeader(config, accessToken)
  }

  return config
})

instance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined

    if (!originalRequest || error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    const { refreshToken } = store.getState().auth

    if (!refreshToken) {
      store.dispatch(logout())
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingRequests.push((newToken) => {
          if (!newToken) {
            reject(error)
            return
          }

          applyAuthHeader(originalRequest, newToken)
          resolve(instance(originalRequest))
        })
      })
    }

    isRefreshing = true

    try {
      const refreshResponse = await axios.post<{ accessToken: string; refreshToken: string }>(
        `${API_BASE_URL}${endpoints.auth.refresh}`,
        { refreshToken },
        { withCredentials: true }
      )

      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = refreshResponse.data
      store.dispatch(setTokens({ accessToken: newAccessToken, refreshToken: newRefreshToken }))

      pendingRequests.forEach((callback) => callback(newAccessToken))
      pendingRequests = []
      isRefreshing = false

      applyAuthHeader(originalRequest, newAccessToken)

      return instance(originalRequest)
    } catch (refreshError) {
      pendingRequests.forEach((callback) => callback(null))
      pendingRequests = []
      isRefreshing = false
      store.dispatch(logout())
      return Promise.reject(refreshError)
    }
  }
)

function isApiResponse<T>(value: unknown): value is ApiResponse<T> {
  return typeof value === 'object' && value !== null && 'data' in value
}

async function unwrap<T>(request: Promise<AxiosResponse<ApiResponse<T> | T>>) {
  const response = await request
  const payload = response.data
  if (isApiResponse<T>(payload)) {
    return payload.data
  }
  return payload as T
}

export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return unwrap(instance.get(url, config))
}

export async function post<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
  return unwrap(instance.post(url, body, config))
}

export async function put<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
  return unwrap(instance.put(url, body, config))
}

export async function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return unwrap(instance.delete(url, config))
}

export default instance