import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authService } from '@/services/auth.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'

export function ConfirmEmailPage() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const userId = params.get('userId') ?? ''
  const token = params.get('token') ?? ''
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!userId || !token) {
      setStatus('error')
      setMessage(t('auth.confirmEmail.invalidLink'))
      return
    }
    let mounted = true
    authService.confirmEmail({ userId, token })
      .then((res) => {
        if (!mounted) return
        setStatus('success')
        setMessage(typeof res === 'string' && res ? res : t('auth.confirmEmail.defaultSuccess'))
      })
      .catch((err) => {
        if (!mounted) return
        setStatus('error')
        setMessage(normalizeApiError(err).message)
      })
    return () => { mounted = false }
  }, [userId, token, t])

  return (
    <div className="container-app flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {status === 'loading' && <Loader2 size={22} className="animate-spin" />}
            {status === 'success' && <CheckCircle2 size={22} className="text-green-600 dark:text-green-400" />}
            {status === 'error' && <XCircle size={22} className="text-destructive" />}
          </div>
          <CardTitle className="text-2xl">{t('auth.confirmEmail.title')}</CardTitle>
          <CardDescription>{t('auth.confirmEmail.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm leading-7 text-muted-foreground">{message ?? t('auth.confirmEmail.confirming')}</p>
          {status !== 'loading' && (
            <Link to="/login"><Button className="w-full">{t('auth.confirmEmail.goToLogin')}</Button></Link>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
