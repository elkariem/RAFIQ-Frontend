import axios, { AxiosError } from 'axios'
import { API_BASE_URL, API_PREFIX } from '@/constants/config'
import { translate } from '@/app/language-provider'
import { clearStoredToken, getStoredToken } from '@/lib/auth'
import type { ApiExceptionResponse, ApiValidationResponse } from '@/types/api'

const isNgrok = /ngrok-free\.app|ngrok-free\.dev|ngrok\.io|ngrok\.app/i.test(API_BASE_URL)

export const api = axios.create({
  baseURL: `${API_BASE_URL}${API_PREFIX}`,
  headers: {
    'Content-Type': 'application/json',
    ...(isNgrok ? { 'ngrok-skip-browser-warning': 'true' } : {}),
  },
})

api.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  // Let browser set multipart boundary
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    handleUnauthorized(error)
    return Promise.reject(error)
  },
)

export type NormalizedApiError = {
  statusCode?: number
  message: string
  errors?: string[]
  details?: string | null
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<ApiValidationResponse | ApiExceptionResponse | string>
    const data = ax.response?.data
    if (typeof data === 'string') {
      return { statusCode: ax.response?.status, message: data }
    }
    if (data && typeof data === 'object') {
      const d = data as ApiValidationResponse & ApiExceptionResponse
      const errors = Array.isArray(d.errors) ? d.errors.filter((e): e is string => typeof e === 'string') : undefined
      return {
        statusCode: d.statusCode ?? ax.response?.status,
        message: d.message || errors?.[0] || ax.message || translate('common.requestFailed'),
        errors,
        details: d.details,
      }
    }
    if (ax.response?.status === 401) {
      return { statusCode: 401, message: translate('common.sessionExpired') }
    }
    return { statusCode: ax.response?.status, message: ax.message || translate('common.networkError') }
  }
  if (error instanceof Error) return { message: error.message }
  return { message: translate('common.error') }
}

export function handleUnauthorized(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    clearStoredToken()
    window.dispatchEvent(new Event('rafiq:unauthorized'))
  }
}

