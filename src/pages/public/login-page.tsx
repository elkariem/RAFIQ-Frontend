import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authService } from '@/services/auth.service'
import { normalizeApiError } from '@/services/api-client'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { getUserFromToken } from '@/lib/auth'

type FormValues = {
  email: string
  password: string
}

export function LoginPage() {
  const { login } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const schema = useMemo(() => z.object({
    email: z.string().min(1, t('auth.validation.emailRequired')).email(t('auth.validation.emailInvalid')),
    password: z.string().min(1, t('auth.validation.passwordRequired')),
  }), [t])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    try {
      const res = await authService.login(values)
      login(res)
      toast.success(t('auth.login.toastSuccess'))

      const user = getUserFromToken(res.token)
      const roles = user?.roles ?? []
      const defaultPath = roles.includes('Admin')
        ? '/dashboard/admin'
        : roles.includes('Instructor')
          ? '/dashboard/instructor'
          : '/dashboard/student'

      navigate(defaultPath, { replace: true })
    } catch (error) {
      const normalized = normalizeApiError(error)
      setServerError(normalized.message)
    }
  }

  return (
    <div className="container-app flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><LogIn size={20} /></div>
          <CardTitle className="text-2xl">{t('auth.login.title')}</CardTitle>
          <CardDescription>{t('auth.login.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            {serverError && <div className="rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive">{serverError}</div>}
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.login.emailLabel')}</Label>
              <Input id="email" type="email" dir="ltr" placeholder={t('auth.login.emailPlaceholder')} autoComplete="email" {...register('email')} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="password">{t('auth.login.passwordLabel')}</Label>
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">{t('auth.login.forgotLink')}</Link>
              </div>
              <div className="relative">
                <Input id="password" type={showPassword ? 'text' : 'password'} dir="ltr" className="pr-10 text-left" placeholder={t('auth.login.passwordPlaceholder')} autoComplete="current-password" {...register('password')} />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t('auth.login.noAccount')} <Link to="/register" className="font-medium text-primary hover:underline">{t('auth.login.createNow')}</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
