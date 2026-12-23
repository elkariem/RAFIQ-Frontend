import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { getCurrentLanguage, getLocaleTag, translate, type Language } from '@/app/language-provider'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(value?: string | null, lang: Language = getCurrentLanguage()) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(getLocaleTag(lang), { dateStyle: 'medium' }).format(date)
}

export function formatTime(value?: string | null, lang: Language = getCurrentLanguage()) {
  if (!value) return '—'
  // TimeOnly like "14:30:00"
  const [h, m] = value.split(':')
  if (h === undefined || m === undefined) return value
  const date = new Date()
  date.setHours(Number(h), Number(m), 0, 0)
  return new Intl.DateTimeFormat(getLocaleTag(lang), { timeStyle: 'short' }).format(date)
}

export function formatPrice(amount?: number | null, currency = 'EGP', lang: Language = getCurrentLanguage()) {
  if (amount === undefined || amount === null) return '—'
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDuration(seconds?: number | null, lang: Language = getCurrentLanguage()) {
  const hUnit = translate('units.hourShort', undefined, lang)
  const mUnit = translate('units.minuteShort', undefined, lang)
  const sUnit = translate('units.secondShort', undefined, lang)
  if (!seconds || seconds < 0) return `0${mUnit}`
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}${hUnit} ${m}${mUnit}`
  if (m > 0) return `${m}${mUnit} ${s}${sUnit}`
  return `${s}${sUnit}`
}

export function initials(name?: string | null) {
  if (!name) return 'R'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'R'
}

export function getErrorMessage(error: unknown, fallback?: string) {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object') {
    const e = error as { message?: string; errors?: string[] }
    if (e.errors && e.errors.length > 0) return e.errors.join(' ')
    if (e.message) return e.message
  }
  return fallback ?? translate('common.error')
}
