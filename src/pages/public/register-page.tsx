import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { CheckCircle2, Eye, EyeOff, Loader2, UserPlus, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authService } from '@/services/auth.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#^()_\-+=])[A-Za-z\d@$!%*?&.#^()_\-+=]{8,}$/
const phoneRegex = /^01[0125][0-9]{8}$/
const userNameRegex = /^[A-Za-z0-9 ]+$/

type FormValues = {
  userName: string
  phoneNumber: string
  email: string
  password: string
  confirmPassword: string
}

type Availability = 'idle' | 'checking' | 'available' | 'taken' | 'error'

export function RegisterPage() {
  const { t } = useLanguage()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [emailStatus, setEmailStatus] = useState<Availability>('idle')
  const [phoneStatus, setPhoneStatus] = useState<Availability>('idle')

  const schema = useMemo(() => z.object({
    userName: z.string().min(2, t('auth.validation.nameMin')).max(80, t('auth.validation.nameMax')).regex(userNameRegex, t('auth.validation.nameAlphanumeric')),
    phoneNumber: z.string().regex(phoneRegex, t('auth.validation.phoneInvalid')),
    email: z.string().min(1, t('auth.validation.emailRequired')).email(t('auth.validation.emailInvalid')),
    password: z.string().regex(passwordRegex, t('auth.validation.passwordRules')),
    confirmPassword: z.string().min(1, t('auth.validation.confirmPasswordRequired')),
  }).refine((v) => v.password === v.confirmPassword, { message: t('auth.validation.passwordsMismatch'), path: ['confirmPassword'] }), [t])

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: { userName: '', phoneNumber: '', email: '', password: '', confirmPassword: '' },
  })

  const emailValue = watch('email')
  const phoneValue = watch('phoneNumber')

  useEffect(() => {
    const email = (emailValue || '').trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailStatus('idle'); return }
    let cancelled = false
    setEmailStatus('checking')
    const timer = setTimeout(async () => {
      try {
        const exists = await authService.emailExists(email)
        if (!cancelled) setEmailStatus(exists ? 'taken' : 'available')
      } catch {
        if (!cancelled) setEmailStatus('error')
      }
    }, 450)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [emailValue])

  useEffect(() => {
    const phone = (phoneValue || '').trim()
    if (!phoneRegex.test(phone)) { setPhoneStatus('idle'); return }
    let cancelled = false
    setPhoneStatus('checking')
    const timer = setTimeout(async () => {
      try {
        const exists = await authService.phoneNumberExists(phone)
        if (!cancelled) setPhoneStatus(exists ? 'taken' : 'available')
      } catch {
        if (!cancelled) setPhoneStatus('error')
      }
    }, 450)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [phoneValue])

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    if (emailStatus === 'taken') { setServerError(t('auth.register.emailTaken')); return }
    if (phoneStatus === 'taken') { setServerError(t('auth.register.phoneTaken')); return }
    try {
      const res = await authService.register(values)
      setSuccess(t('auth.register.successMessage', { email: res.email }))
      toast.success(t('auth.register.toastSuccess'))
    } catch (error) {
      const normalized = normalizeApiError(error)
      setServerError(normalized.errors?.length ? normalized.errors.join(' ') : normalized.message)
    }
  }

  const AvailabilityHint = ({ status, available, taken }: { status: Availability; available: string; taken: string }) => {
    if (status === 'checking') return <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 size={13} className="animate-spin" />{t('auth.register.checking')}</p>
    if (status === 'available') return <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400"><CheckCircle2 size={13} />{available}</p>
    if (status === 'taken') return <p className="flex items-center gap-1.5 text-xs text-destructive"><XCircle size={13} />{taken}</p>
    return null
  }

  return (
    <div className="container-app flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><UserPlus size={20} /></div>
          <CardTitle className="text-2xl">{t('auth.register.title')}</CardTitle>
          <CardDescription>{t('auth.register.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-400">{success}</div>
              <Link to="/login"><Button className="w-full">{t('auth.register.goToLogin')}</Button></Link>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              {serverError && <div className="rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive">{serverError}</div>}
              <div className="space-y-2">
                <Label htmlFor="userName">{t('auth.register.nameLabel')}</Label>
                <Input id="userName" placeholder={t('auth.register.namePlaceholder')} autoComplete="name" {...register('userName', {
                  onChange: (e) => { e.target.value = e.target.value.replace(/[^A-Za-z0-9 ]/g, '') },
                })} />
                {errors.userName ? <p className="text-sm text-destructive">{errors.userName.message}</p> : <p className="text-xs text-muted-foreground">{t('auth.register.nameHint')}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">{t('auth.register.phoneLabel')}</Label>
                <Input id="phoneNumber" dir="ltr" placeholder={t('auth.register.phonePlaceholder')} autoComplete="tel" {...register('phoneNumber')} />
                {errors.phoneNumber
                  ? <p className="text-sm text-destructive">{errors.phoneNumber.message}</p>
                  : <AvailabilityHint status={phoneStatus} available={t('auth.register.phoneAvailable')} taken={t('auth.register.phoneTaken')} />}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.register.emailLabel')}</Label>
                <Input id="email" type="email" dir="ltr" placeholder={t('auth.register.emailPlaceholder')} autoComplete="email" {...register('email')} />
                {errors.email
                  ? <p className="text-sm text-destructive">{errors.email.message}</p>
                  : <AvailabilityHint status={emailStatus} available={t('auth.register.emailAvailable')} taken={t('auth.register.emailTaken')} />}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.register.passwordLabel')}</Label>
                <div className="relative">
                  <Input id="password" type={showPassword ? 'text' : 'password'} dir="ltr" className="pr-10 text-left" placeholder={t('auth.register.passwordPlaceholder')} autoComplete="new-password" {...register('password')} />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('auth.register.confirmLabel')}</Label>
                <Input id="confirmPassword" type={showPassword ? 'text' : 'password'} dir="ltr" className="text-left" placeholder={t('auth.register.confirmPlaceholder')} autoComplete="new-password" {...register('confirmPassword')} />
                {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? t('auth.register.submitting') : t('auth.register.submit')}</Button>
            </form>
          )}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t('auth.register.haveAccount')} <Link to="/login" className="font-medium text-primary hover:underline">{t('auth.register.signIn')}</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
