import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FileText } from 'lucide-react'
import { toast } from 'sonner'
import { isAxiosError } from 'axios'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { adminService } from '@/services/admin.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'
import { labelApplicationStatus, labelWorkPreference } from '@/lib/labels'
import { formatDate } from '@/lib/utils'
import type { ApplicationStauts } from '@/types/domain'

export function AdminApplicationsPage() {
  const qc = useQueryClient()
  const { t, language } = useLanguage()
  const [resumeLoadingId, setResumeLoadingId] = useState<number | null>(null)
  const [pendingActionId, setPendingActionId] = useState<number | null>(null)
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-applications'],
    queryFn: async () => { try { return await adminService.getApplications() } catch (e) { if (isAxiosError(e) && e.response?.status === 404) return []; throw e } },
  })

  const mutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: ApplicationStauts }) => {
      setPendingActionId(id)
      const form = new FormData()
      form.append('Id', String(id))
      form.append('ApplicationStauts', status)
      return adminService.acceptApplication(form)
    },
    onSuccess: (msg) => {
      toast.success(typeof msg === 'string' && msg ? msg : t('admin.applications.updatedToast'))
      qc.invalidateQueries({ queryKey: ['admin-applications'] })
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
    onSettled: () => setPendingActionId(null),
  })

  const openResume = async (id: number) => {
    if (resumeLoadingId !== null) return
    setResumeLoadingId(id)
    try {
      const blob = await adminService.getResumeBlob(id)
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener,noreferrer')
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (err) {
      toast.error(normalizeApiError(err).message)
    } finally {
      setResumeLoadingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('nav.adminDashboard')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('admin.applications.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('admin.applications.subtitle')}</p>
      </div>

      {isLoading ? <div className="flex min-h-[200px] items-center justify-center"><Spinner className="h-7 w-7" /></div> : isError || !data ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('admin.applications.loadError')}</CardContent></Card>
      ) : data.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('admin.applications.empty')}</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {data.map((app) => (
            <Card key={app.id}>
              <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display font-semibold">{t('admin.applications.cardTitle', { id: app.id })}</p>
                    <Badge variant={app.applicationStauts === 'Approved' ? 'success' : app.applicationStauts === 'Rejected' ? 'danger' : 'warning'}>
                      {labelApplicationStatus(app.applicationStauts, language)}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span>{t('admin.applications.jobRole')}: <span className="text-foreground" dir="auto">{app.jobRole}</span></span>
                    <span>{t('admin.applications.workPreference')}: <span className="text-foreground">{labelWorkPreference(app.workPreference, language)}</span></span>
                    <span>{t('admin.applications.submittedAt')}: <span className="text-foreground">{formatDate(app.createdAt, language)}</span></span>
                    <span>{t('admin.applications.instructorId')}: <span className="text-foreground" dir="ltr">{app.instructorId}</span></span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => openResume(app.id)} disabled={resumeLoadingId === app.id}>
                    <FileText size={15} />{resumeLoadingId === app.id ? t('admin.applications.opening') : t('admin.applications.resume')}
                  </Button>
                  {app.applicationStauts !== 'Approved' && (
                    <Button size="sm" onClick={() => mutation.mutate({ id: app.id, status: 'Approved' })} disabled={mutation.isPending && pendingActionId === app.id}>
                      {mutation.isPending && pendingActionId === app.id ? t('common.saving') : t('admin.applications.approve')}
                    </Button>
                  )}
                  {app.applicationStauts !== 'Rejected' && (
                    <Button size="sm" variant="destructive" onClick={() => mutation.mutate({ id: app.id, status: 'Rejected' })} disabled={mutation.isPending && pendingActionId === app.id}>
                      {mutation.isPending && pendingActionId === app.id ? t('common.saving') : t('admin.applications.reject')}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
