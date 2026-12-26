import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authService } from '@/services/auth.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#^()_\-+=])[A-Za-z\d@$!%*?&.#^()_\-+=]{8,}$/

type FormValues = { newPassword: string; confirmPassword: string }

export function ResetPasswordPage() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const userId = params.get('userId') ?? ''
  const token = params.get('token') ?? ''
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const schema = useMemo(() => z.object({
    newPassword: z.string().regex(passwordRegex, t('auth.validation.passwordRules')),
    confirmPassword: z.string().min(1, t('auth.validation.confirmPasswordRequired')),
  }).refine((v) => v.newPassword === v.confirmPassword, { message: t('auth.validation.passwordsMismatch'), path: ['confirmPassword'] }), [t])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const missing = !userId || !token

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    try {
      const message = await authService.resetPassword({ userId, token, newPassword: values.newPassword })
      setSuccess(typeof message === 'string' && message ? message : t('auth.reset.defaultSuccess'))
    } catch (error) {
      const normalized = normalizeApiError(error)
      setServerError(normalized.message)
    }
  }

  return (
    <div className="container-app flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><KeyRound size={20} /></div>
          <CardTitle className="text-2xl">{t('auth.reset.title')}</CardTitle>
          <CardDescription>{t('auth.reset.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          {missing ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive">{t('auth.reset.invalidLink')}</div>
              <Link to="/forgot-password"><Button className="w-full">{t('auth.reset.requestNew')}</Button></Link>
            </div>
          ) : success ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-400">{success}</div>
              <Link to="/login"><Button className="w-full">{t('nav.login')}</Button></Link>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              {serverError && <div className="rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive">{serverError}</div>}
              <div className="space-y-2">
                <Label htmlFor="newPassword">{t('auth.reset.newPasswordLabel')}</Label>
                <div className="relative">
                  <Input id="newPassword" type={showPassword ? 'text' : 'password'} dir="ltr" className="pr-10 text-left" autoComplete="new-password" {...register('newPassword')} />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.newPassword && <p className="text-sm text-destructive">{errors.newPassword.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('auth.reset.confirmLabel')}</Label>
                <Input id="confirmPassword" type={showPassword ? 'text' : 'password'} dir="ltr" className="text-left" autoComplete="new-password" {...register('confirmPassword')} />
                {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? t('auth.reset.submitting') : t('auth.reset.submit')}</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
