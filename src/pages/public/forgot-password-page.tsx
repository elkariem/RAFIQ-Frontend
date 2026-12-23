import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authService } from '@/services/auth.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'

type FormValues = { email: string }

export function ForgotPasswordPage() {
  const { t } = useLanguage()
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const schema = useMemo(() => z.object({
    email: z.string().min(1, t('auth.validation.emailRequired')).email(t('auth.validation.emailInvalid')),
  }), [t])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    try {
      const message = await authService.forgotPassword(values.email)
      setSuccess(typeof message === 'string' && message ? message : t('auth.forgot.defaultSuccess'))
    } catch (error) {
      const normalized = normalizeApiError(error)
      setServerError(normalized.message)
    }
  }

  return (
    <div className="container-app flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Mail size={20} /></div>
          <CardTitle className="text-2xl">{t('auth.forgot.title')}</CardTitle>
          <CardDescription>{t('auth.forgot.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-400">{success}</div>
              <Link to="/login"><Button variant="outline" className="w-full">{t('auth.forgot.backToLogin')}</Button></Link>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              {serverError && <div className="rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive">{serverError}</div>}
              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.forgot.emailLabel')}</Label>
                <Input id="email" type="email" dir="ltr" placeholder={t('auth.forgot.emailPlaceholder')} autoComplete="email" {...register('email')} />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? t('auth.forgot.submitting') : t('auth.forgot.submit')}</Button>
            </form>
          )}
          <p className="mt-6 text-center text-sm text-muted-foreground"><Link to="/login" className="font-medium text-primary hover:underline">{t('auth.forgot.backToLogin')}</Link></p>
        </CardContent>
      </Card>
    </div>
  )
}
