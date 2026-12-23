import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/features/auth/auth-context'
import { LanguageProvider, useLanguage } from './language-provider'
import { queryClient } from './query-client'
import { ThemeProvider } from './theme-provider'

function LocalizedToaster() {
  const { dir } = useLanguage()
  return <Toaster richColors dir={dir} position={dir === 'rtl' ? 'top-left' : 'top-right'} />
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <BrowserRouter>{children}</BrowserRouter>
            <LocalizedToaster />
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </LanguageProvider>
  )
}
