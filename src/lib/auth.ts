import { STORAGE_KEYS } from '@/constants/config'
import type { AppRole, AuthUser } from '@/types/auth'

const CLAIMS = {
  id: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier', 'nameid', 'sub'],
  name: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name', 'unique_name', 'name'],
  email: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress', 'email'],
  phone: ['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/mobilephone', 'mobilephone', 'phone_number'],
  role: ['http://schemas.microsoft.com/ws/2008/06/identity/claims/role', 'role'],
}

type JwtPayload = Record<string, unknown>

function base64UrlDecode(input: string): string {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
  return decodeURIComponent(
    atob(padded)
      .split('')
      .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join(''),
  )
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    return JSON.parse(base64UrlDecode(parts[1])) as JwtPayload
  } catch {
    return null
  }
}

function pick(payload: JwtPayload, keys: string[]): unknown {
  for (const key of keys) {
    if (payload[key] !== undefined && payload[key] !== null) return payload[key]
  }
  return undefined
}

function normalizeRoles(value: unknown): AppRole[] {
  const allowed: AppRole[] = ['Student', 'Instructor', 'Admin']
  const raw = Array.isArray(value) ? value : value ? [value] : []
  return raw.filter((r): r is AppRole => typeof r === 'string' && (allowed as string[]).includes(r))
}

export function getUserFromToken(token: string): AuthUser | null {
  const payload = decodeJwt(token)
  if (!payload) return null
  const id = pick(payload, CLAIMS.id)
  const name = pick(payload, CLAIMS.name)
  const email = pick(payload, CLAIMS.email)
  const phone = pick(payload, CLAIMS.phone)
  const roles = normalizeRoles(pick(payload, CLAIMS.role))
  if (typeof id !== 'string' || typeof email !== 'string') return null
  return {
    id,
    name: typeof name === 'string' ? name : email,
    email,
    phoneNumber: typeof phone === 'string' ? phone : undefined,
    roles,
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeJwt(token)
  if (!payload || typeof payload.exp !== 'number') return true
  return payload.exp * 1000 <= Date.now()
}

export function getStoredToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.token)
}

export function setStoredToken(token: string) {
  localStorage.setItem(STORAGE_KEYS.token, token)
}

export function clearStoredToken() {
  localStorage.removeItem(STORAGE_KEYS.token)
}

export function hasRole(user: AuthUser | null | undefined, role: AppRole): boolean {
  return !!user?.roles.includes(role)
}

export function hasAnyRole(user: AuthUser | null | undefined, roles: AppRole[]): boolean {
  return !!user && roles.some((r) => user.roles.includes(r))
}
