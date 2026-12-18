import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import axios from 'axios'

export type AuthResponse = {
  access_token: string
  token_type: string
  name: string
  email: string
}

type AuthContextValue = {
  user: Pick<AuthResponse, 'name' | 'email'> | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (auth: AuthResponse) => void
  logout: () => void
}

const AUTH_STORAGE_KEY = 'meterline-auth'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function readStoredAuth(): AuthResponse | null {
  const stored = localStorage.getItem(AUTH_STORAGE_KEY)
  if (!stored) return null

  try {
    const auth = JSON.parse(stored) as Partial<AuthResponse>
    if (
      typeof auth.access_token !== 'string' ||
      typeof auth.name !== 'string' ||
      typeof auth.email !== 'string'
    ) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return null
    }
    return auth as AuthResponse
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

function setAuthorizationHeader(token: string | null) {
  if (token) {
    axios.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    delete axios.defaults.headers.common.Authorization
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthResponse | null>(() => readStoredAuth())

  setAuthorizationHeader(auth?.access_token ?? null)

  function login(nextAuth: AuthResponse) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth))
    setAuthorizationHeader(nextAuth.access_token)
    setAuth(nextAuth)
  }

  function logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setAuthorizationHeader(null)
    setAuth(null)
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user: auth ? { name: auth.name, email: auth.email } : null,
      accessToken: auth?.access_token ?? null,
      isAuthenticated: Boolean(auth),
      login,
      logout,
    }),
    [auth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
