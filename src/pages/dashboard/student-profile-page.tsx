import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { profileService } from '@/services/profile.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'
import { labelRole } from '@/lib/labels'
import { ResolvedImage } from '@/components/shared/resolved-image'

type FormValues = {
  headline: string
  city: string
  bio: string
  dateOfBirth: string
  linkedInUrl: string
  twitterUrl: string
  facebookUrl: string
  instagramUrl: string
}

export function StudentProfilePage({ roleLabel = 'Student' }: { roleLabel?: 'Student' | 'Instructor' }) {
  const qc = useQueryClient()
  const { t, language } = useLanguage()
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['my-profile'], queryFn: profileService.getMyProfile, retry: 0 })
  const [file, setFile] = useState<File | null>(null)
  const [imgBroken, setImgBroken] = useState(false)
  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: { headline: '', city: '', bio: '', dateOfBirth: '', linkedInUrl: '', twitterUrl: '', facebookUrl: '', instagramUrl: '' },
  })

  useEffect(() => {
    if (data) {
      setImgBroken(false)
      reset({
        headline: data.headline ?? '',
        city: data.city ?? '',
        bio: data.bio ?? '',
        dateOfBirth: data.dateOfBirth ? data.dateOfBirth.slice(0, 10) : '',
        linkedInUrl: data.linkedInUrl ?? '',
        twitterUrl: data.twitterUrl ?? '',
        facebookUrl: data.facebookUrl ?? '',
        instagramUrl: data.instagramUrl ?? '',
      })
    }
  }, [data, reset])

  const mutation = useMutation({
    mutationFn: (form: FormData) => profileService.updateMyProfile(form),
    onSuccess: () => { toast.success(t('student.profile.updatedToast')); qc.invalidateQueries({ queryKey: ['my-profile'] }) },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const onSubmit = (values: FormValues) => {
    const form = new FormData()
    if (values.headline) form.append('Headline', values.headline)
    if (values.city) form.append('City', values.city)
    if (values.bio) form.append('Bio', values.bio)
    if (values.dateOfBirth) form.append('DateOfBirth', new Date(values.dateOfBirth).toISOString())
    if (values.linkedInUrl) form.append('LinkedInUrl', values.linkedInUrl)
    if (values.twitterUrl) form.append('TwitterUrl', values.twitterUrl)
    if (values.facebookUrl) form.append('FacebookUrl', values.facebookUrl)
    if (values.instagramUrl) form.append('InstagramUrl', values.instagramUrl)
    if (file) form.append('ProfilePicture', file)
    mutation.mutate(form)
  }

  if (isLoading) return <div className="flex min-h-[200px] items-center justify-center"><Spinner className="h-7 w-7" /></div>
  if (isError || !data) {
    const err = normalizeApiError(error)
    return (
      <Card>
        <CardContent className="space-y-3 p-6">
          <p className="font-medium">{t('student.profile.loadError')}</p>
          <p className="text-sm text-muted-foreground">{err.message}{err.statusCode ? ` (HTTP ${err.statusCode})` : ''}</p>
          <p className="text-xs text-muted-foreground">{t('student.profile.instructorHint')}</p>
          <Button variant="outline" onClick={() => refetch()}>{t('common.retry')}</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('student.profile.dashboardSuffix', { role: labelRole(roleLabel, language) })}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('student.profile.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('student.profile.subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader><CardTitle>{t('student.profile.previewTitle')}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
                {data.profilePicture && !imgBroken ? (
                  <ResolvedImage src={data.profilePicture} alt={data.userName} className="h-full w-full object-cover" onError={() => setImgBroken(true)} />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display font-bold text-muted-foreground">{data.userName?.slice(0, 2).toUpperCase()}</div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold" dir="auto">{data.userName}</p>
                <p className="truncate text-sm text-muted-foreground" dir="auto">{data.headline || t('student.profile.addHeadline')}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p><span className="text-muted-foreground">{t('common.email')}:</span> <span dir="ltr">{data.email}</span></p>
              <p><span className="text-muted-foreground">{t('common.phone')}:</span> <span dir="ltr">{data.phoneNumber || t('common.dash')}</span></p>
              <p><span className="text-muted-foreground">{t('common.city')}:</span> <span dir="auto">{data.city || t('common.dash')}</span></p>
              <p><span className="text-muted-foreground">{t('common.role')}:</span> {labelRole(data.role || roleLabel, language)}</p>
              <p><span className="text-muted-foreground">{t('common.bio')}:</span> <span dir="auto">{data.bio || t('common.dash')}</span></p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('student.profile.editTitle')}</CardTitle>
            <CardDescription>{t('student.profile.editDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="headline">{t('common.headline')}</Label><Input id="headline" {...register('headline')} /></div>
                <div className="space-y-2"><Label htmlFor="city">{t('common.city')}</Label><Input id="city" {...register('city')} /></div>
              </div>
              <div className="space-y-2"><Label htmlFor="bio">{t('common.bio')}</Label><textarea id="bio" className="min-h-28 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/20" {...register('bio')} /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="dateOfBirth">{t('common.dateOfBirth')}</Label><Input id="dateOfBirth" type="date" dir="ltr" {...register('dateOfBirth')} /></div>
                <div className="space-y-2"><Label htmlFor="picture">{t('student.profile.pictureLabel')}</Label><Input id="picture" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="linkedInUrl">{t('student.profile.linkedIn')}</Label><Input id="linkedInUrl" dir="ltr" {...register('linkedInUrl')} /></div>
                <div className="space-y-2"><Label htmlFor="twitterUrl">{t('student.profile.twitter')}</Label><Input id="twitterUrl" dir="ltr" {...register('twitterUrl')} /></div>
                <div className="space-y-2"><Label htmlFor="facebookUrl">{t('student.profile.facebook')}</Label><Input id="facebookUrl" dir="ltr" {...register('facebookUrl')} /></div>
                <div className="space-y-2"><Label htmlFor="instagramUrl">{t('student.profile.instagram')}</Label><Input id="instagramUrl" dir="ltr" {...register('instagramUrl')} /></div>
              </div>
              <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? t('common.saving') : t('common.saveChanges')}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
