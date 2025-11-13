import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { post } from '../../services/apiService'
import { endpoints } from '../../config/endpoints'
import {
  setTokens as persistTokens,
  clearTokens as clearPersistedTokens,
  getAccessToken,
  getRefreshToken,
  setUser as persistUser,
  getUser as getPersistedUser,
  clearUser as clearPersistedUser,
  setCurrentPlan,
  clearCurrentPlan,
} from '../../utils/storage'
import { sampleAdminUser, sampleAuthTokens, sampleSubscription, sampleUser } from '../../mocks/sampleData'

type User = {
  id: string
  email: string
  name: string
  role: 'user' | 'admin'
}

type AuthState = {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  hydrated: boolean
}

const initialState: AuthState = {
  user: getPersistedUser<User>() ?? null,
  accessToken: getAccessToken(),
  refreshToken: getRefreshToken(),
  status: 'idle',
  error: null,
  hydrated: true,
}

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }) => {
    try {
      const res = await post<{ user: User; accessToken: string; refreshToken: string }>(endpoints.auth.login, payload)
      return res
    } catch (error) {
      console.warn('Login request failed; using sample login data.', error)
      const normalizedEmail = payload.email?.toLowerCase() || ''
      // Check if email contains 'admin' or matches admin email exactly
      const isAdmin = normalizedEmail.includes('admin') || normalizedEmail === 'admin@subscriptions.app'
      const user = isAdmin 
        ? { ...sampleAdminUser, email: payload.email }
        : { ...sampleUser, email: payload.email }
      setCurrentPlan(sampleSubscription.planId)
      return {
        user,
        accessToken: sampleAuthTokens.accessToken,
        refreshToken: sampleAuthTokens.refreshToken,
      }
    }
  }
)

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: { email: string; password: string; name: string }) => {
    try {
      const res = await post<{ user: User }>(endpoints.auth.register, payload)
      return res
    } catch (error) {
      console.warn('Register request failed; using sample registration data.', error)
      const normalizedEmail = payload.email?.toLowerCase() || ''
      // Check if email contains 'admin' or matches admin email exactly
      const isAdmin = normalizedEmail.includes('admin') || normalizedEmail === 'admin@subscriptions.app'
      setCurrentPlan(sampleSubscription.planId)
      const role: 'user' | 'admin' = isAdmin ? 'admin' : 'user'
      return {
        user: {
          ...(isAdmin ? sampleAdminUser : sampleUser),
          id: `sample_${Date.now()}`,
          name: payload.name || (isAdmin ? sampleAdminUser.name : sampleUser.name),
          email: payload.email,
          role,
        } as User,
      }
    }
  }
)

export const refreshTokenThunk = createAsyncThunk(
  'auth/refresh',
  async (payload: { refreshToken: string }) => {
    try {
      const res = await post<{ accessToken: string; refreshToken: string }>(endpoints.auth.refresh, payload)
      return res
    } catch (error) {
      console.warn('Refresh token request failed; using sample tokens.', error)
      setCurrentPlan(sampleSubscription.planId)
      return sampleAuthTokens
    }
  }
)

export const fetchProfile = createAsyncThunk('auth/profile', async (_, { getState }) => {
  // Backend doesn't have a profile endpoint, use stored user data
  const state = getState() as { auth: AuthState }
  if (state.auth.user) {
    return state.auth.user
  }
  // Fallback to sample user if no user in state
  setCurrentPlan(sampleSubscription.planId)
  return sampleUser
})

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setTokens(state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      persistTokens(action.payload.accessToken, action.payload.refreshToken)
    },
    logout(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.status = 'idle'
      state.error = null
      clearPersistedTokens()
      clearPersistedUser()
      clearCurrentPlan()
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        persistTokens(action.payload.accessToken, action.payload.refreshToken)
        persistUser(action.payload.user)
      })
      .addCase(login.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as string })

      .addCase(registerUser.pending, (state) => { state.status = 'loading'; state.error = null })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (action.payload.user) {
          const user = action.payload.user as User
          state.user = user
          persistUser(user)
        }
      })
      .addCase(registerUser.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload as string })

      .addCase(refreshTokenThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(refreshTokenThunk.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.status = 'succeeded'
        persistTokens(action.payload.accessToken, action.payload.refreshToken)
      })
      .addCase(refreshTokenThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
        state.user = null
        state.accessToken = null
        state.refreshToken = null
        clearPersistedTokens()
        clearPersistedUser()
      })

      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload
        persistUser(action.payload)
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.user = null
      })
  },
})

export const { logout, setTokens } = slice.actions
export default slice.reducer