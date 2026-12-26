export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://points-pennsylvania-straight-beijing.trycloudflare.com').replace(/\/+$/, '')
export const API_PREFIX = '/api/v1'

export const STORAGE_KEYS = {
  token: 'rafiq_token',
  theme: 'rafiq_theme',
  language: 'rafiq_lang',
} as const
