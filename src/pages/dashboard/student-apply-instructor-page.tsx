import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { categoryService } from '@/services/category.service'
import { instructorService } from '@/services/instructor.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'
import { labelWorkPreference } from '@/lib/labels'
import type { WorkPreference } from '@/types/domain'

export function StudentApplyInstructorPage() {
  const { t, language } = useLanguage()
  const rolesQuery = useQuery({ queryKey: ['job-roles'], queryFn: categoryService.getJobRoles })
  const [jobRoleId, setJobRoleId] = useState('')
  const [workPreference, setWorkPreference] = useState<WorkPreference>('Remote')
  const [resume, setResume] = useState<File | null>(null)

  const mutation = useMutation({
    mutationFn: (form: FormData) => instructorService.apply(form),
    onSuccess: (msg) => toast.success(typeof msg === 'string' && msg ? msg : t('student.apply.successToast')),
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!jobRoleId) return toast.error(t('student.apply.roleRequired'))
    if (!resume) return toast.error(t('student.apply.resumeRequired'))
    const form = new FormData()
    form.append('Resume', resume)
    form.append('WorkPreference', workPreference)
    form.append('JobRoleId', jobRoleId)
    mutation.mutate(form)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('student.apply.kicker')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('student.apply.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('student.apply.subtitle')}</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>{t('student.apply.cardTitle')}</CardTitle>
          <CardDescription>{t('student.apply.cardDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          {rolesQuery.isLoading ? <Spinner /> : (
            <form className="space-y-4" onSubmit={submit}>
              <div className="space-y-2">
                <Label htmlFor="jobRole">{t('student.apply.jobRole')}</Label>
                <select id="jobRole" className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm" value={jobRoleId} onChange={(e) => setJobRoleId(e.target.value)}>
                  <option value="">{t('student.apply.selectRole')}</option>
                  {(rolesQuery.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="workPreference">{t('student.apply.workPreference')}</Label>
                <select id="workPreference" className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm" value={workPreference} onChange={(e) => setWorkPreference(e.target.value as WorkPreference)}>
                  <option value="Remote">{labelWorkPreference('Remote', language)}</option>
                  <option value="Onsite">{labelWorkPreference('Onsite', language)}</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="resume">{t('student.apply.resume')}</Label>
                <input id="resume" type="file" accept="application/pdf,.pdf" className="block w-full text-sm text-muted-foreground file:me-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium" onChange={(e) => setResume(e.target.files?.[0] ?? null)} />
              </div>
              <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? t('student.apply.submitting') : t('student.apply.submit')}</Button>
              <p className="text-xs leading-5 text-muted-foreground">{t('student.apply.note')}</p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
