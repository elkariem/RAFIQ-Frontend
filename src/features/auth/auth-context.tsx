import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { clearStoredToken, getStoredToken, getUserFromToken, isTokenExpired, setStoredToken } from '@/lib/auth'
import { translate } from '@/app/language-provider'
import type { AppRole, AuthUser, LoginResponse } from '@/types/auth'

type AuthState = {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  isReady: boolean
  login: (response: LoginResponse) => void
  logout: () => void
  hasRole: (role: AppRole) => boolean
  hasAnyRole: (roles: AppRole[]) => boolean
}

const AuthContext = createContext<AuthState | undefined>(undefined)

function readInitial() {
  const token = getStoredToken()
  if (!token || isTokenExpired(token)) {
    clearStoredToken()
    return { token: null, user: null }
  }
  const user = getUserFromToken(token)
  if (!user) {
    clearStoredToken()
    return { token: null, user: null }
  }
  return { token, user }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const initial = readInitial()
    setToken(initial.token)
    setUser(initial.user)
    setIsReady(true)

    const onUnauthorized = () => {
      clearStoredToken()
      setToken(null)
      setUser(null)
    }
    window.addEventListener('rafiq:unauthorized', onUnauthorized)
    return () => window.removeEventListener('rafiq:unauthorized', onUnauthorized)
  }, [])

  const login = (response: LoginResponse) => {
    const nextUser = getUserFromToken(response.token)
    // Fallback: if token decode fails, still store token-less session is unsafe; prefer requiring valid token.
    if (!nextUser) {
      clearStoredToken()
      setToken(null)
      setUser(null)
      throw new Error(translate('auth.tokenReadError'))
    }
    setStoredToken(response.token)
    setToken(response.token)
    setUser({ ...nextUser, name: nextUser.name || response.userName, email: nextUser.email || response.email, phoneNumber: nextUser.phoneNumber || response.phoneNumber })
  }

  const logout = () => {
    clearStoredToken()
    setToken(null)
    setUser(null)
  }

  const value = useMemo<AuthState>(() => ({
    token,
    user,
    isAuthenticated: !!token && !!user,
    isReady,
    login,
    logout,
    hasRole: (role) => !!user?.roles.includes(role),
    hasAnyRole: (roles) => !!user && roles.some((r) => user.roles.includes(r)),
  }), [token, user, isReady])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
