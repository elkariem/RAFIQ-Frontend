import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STORAGE_KEYS } from '@/constants/config'
import en from '@/locales/en.json'
import ar from '@/locales/ar.json'

export type Language = 'en' | 'ar'
export type Direction = 'ltr' | 'rtl'

type TranslationParams = Record<string, string | number>

const dictionaries: Record<Language, Record<string, unknown>> = {
  en: en as Record<string, unknown>,
  ar: ar as Record<string, unknown>,
}

let activeLanguage: Language = 'en'

function readStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'en'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.language)
    if (stored === 'en' || stored === 'ar') return stored
  } catch {
    // ignore storage access issues
  }
  return 'en'
}

function resolveKey(dict: Record<string, unknown>, key: string): unknown {
  return key.split('.').reduce<unknown>((acc, segment) => {
    if (acc && typeof acc === 'object' && segment in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[segment]
    }
    return undefined
  }, dict)
}

function interpolate(text: string, params?: TranslationParams): string {
  if (!params) return text
  return text.replace(/\{\{(\w+)\}\}/g, (_match, name: string) =>
    params[name] !== undefined && params[name] !== null ? String(params[name]) : '',
  )
}

export function getCurrentLanguage(): Language {
  return activeLanguage
}

export function getLocaleTag(lang: Language = activeLanguage): string {
  return lang === 'ar' ? 'ar-EG' : 'en-US'
}

export function translate(key: string, params?: TranslationParams, lang: Language = activeLanguage): string {
  const value = resolveKey(dictionaries[lang], key) ?? resolveKey(dictionaries.en, key)
  if (typeof value === 'string') return interpolate(value, params)
  return key
}

export function translateRaw<T = unknown>(key: string, lang: Language = activeLanguage): T {
  const value = resolveKey(dictionaries[lang], key) ?? resolveKey(dictionaries.en, key)
  return value as T
}

function applyDocumentLanguage(lang: Language) {
  const dir: Direction = lang === 'ar' ? 'rtl' : 'ltr'
  const root = document.documentElement
  root.lang = lang
  root.dir = dir
  root.dataset.lang = lang
  const title = translate('meta.title', undefined, lang)
  const description = translate('meta.description', undefined, lang)
  document.title = title
  const metaDesc = document.querySelector('meta[name="description"]')
  if (metaDesc) metaDesc.setAttribute('content', description)
}

type LanguageContextValue = {
  language: Language
  dir: Direction
  isRTL: boolean
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: (key: string, params?: TranslationParams) => string
  tRaw: <T = unknown>(key: string) => T
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

// Initialize immediately on module load so non-React utilities (formatters, labels, api-client) match stored preference.
activeLanguage = readStoredLanguage()

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const initial = readStoredLanguage()
    activeLanguage = initial
    return initial
  })

  useEffect(() => {
    activeLanguage = language
    applyDocumentLanguage(language)
    try {
      window.localStorage.setItem(STORAGE_KEYS.language, language)
    } catch {
      // ignore storage errors
    }
  }, [language])

  const setLanguage = useCallback((next: Language) => {
    activeLanguage = next
    setLanguageState(next)
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: Language = prev === 'en' ? 'ar' : 'en'
      activeLanguage = next
      return next
    })
  }, [])

  const t = useCallback((key: string, params?: TranslationParams) => translate(key, params, language), [language])
  const tRaw = useCallback(<T = unknown,>(key: string) => translateRaw<T>(key, language), [language])

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      dir: language === 'ar' ? 'rtl' : 'ltr',
      isRTL: language === 'ar',
      setLanguage,
      toggleLanguage,
      t,
      tRaw,
    }),
    [language, setLanguage, toggleLanguage, t, tRaw],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
