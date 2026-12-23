import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { ArrowRight, BookOpen, Calendar, ClipboardCheck, GraduationCap, Layers3, MapPin, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { adminService } from '@/services/admin.service'
import { batchService } from '@/services/batch.service'
import { useLanguage } from '@/app/language-provider'
import { formatDate, formatPrice } from '@/lib/utils'
import { labelBatchStatus } from '@/lib/labels'
import type { BatchResponse } from '@/types/domain'

export function AdminOverviewPage() {
  const { t, language } = useLanguage()
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-dashboard'], queryFn: adminService.getDashboard })
  const batchesQuery = useQuery({
    queryKey: ['admin-all-batches'],
    queryFn: async () => {
      try { return await batchService.getBatches({ pageIndex: 1, pageSize: 50 }) }
      catch (e) { if (isAxiosError(e) && e.response?.status === 404) return { pageIndex: 1, pageSize: 50, count: 0, data: [] as BatchResponse[] }; throw e }
    },
  })

  const stats = data
    ? [
        { label: t('admin.overview.pendingApps'), value: data.totalPendingApplication, icon: ClipboardCheck, hint: t('admin.overview.pendingAppsHint') },
        { label: t('admin.overview.students'), value: data.totalStudents, icon: Users, hint: t('admin.overview.studentsHint') },
        { label: t('admin.overview.instructors'), value: data.totalInstructors, icon: GraduationCap, hint: t('admin.overview.instructorsHint') },
        { label: t('admin.overview.onlineEnrollments'), value: data.totalOnlineEnrollment, icon: BookOpen, hint: t('admin.overview.onlineHint') },
        { label: t('admin.overview.batchEnrollments'), value: data.totalBatchEnrollment, icon: Layers3, hint: t('admin.overview.batchHint') },
      ]
    : []

  const batches = batchesQuery.data?.data ?? []

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 backdrop-blur-sm md:p-8 xl:min-h-[260px] xl:p-10">
        <div className="hero-mesh pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 start-1/3 h-40 w-40 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="section-kicker">{t('admin.overview.kicker')}</p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl xl:text-6xl">
              {t('admin.overview.titleStart')} <span className="text-gradient">{t('admin.overview.titleHighlight')}</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {t('admin.overview.subtitle')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/dashboard/admin/applications"><Button size="lg" className="rounded-full px-7">{t('admin.overview.reviewApplications')} <ArrowRight size={16} className="rtl:rotate-180" /></Button></Link>
              <Link to="/dashboard/admin/batches"><Button size="lg" variant="outline" className="rounded-full bg-card/50 px-7">{t('admin.overview.manageBatches')}</Button></Link>
              <Link to="/dashboard/admin/profiles"><Button size="lg" variant="outline" className="rounded-full bg-card/50 px-7">{t('admin.overview.viewProfiles')}</Button></Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-full sm:max-w-md">
            <div className="rounded-2xl border border-border/70 bg-background/65 p-4 backdrop-blur">
              <div className="flex items-center gap-2 text-primary"><ClipboardCheck size={16} /><span className="text-xs font-medium text-muted-foreground">{t('admin.overview.pendingApps')}</span></div>
              <p className="mt-3 font-display text-3xl font-bold">{isLoading ? '…' : data?.totalPendingApplication ?? 0}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t('admin.overview.pendingShort')}</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/65 p-4 backdrop-blur">
              <div className="flex items-center gap-2 text-primary"><Users size={16} /><span className="text-xs font-medium text-muted-foreground">{t('admin.overview.communityLabel')}</span></div>
              <p className="mt-3 font-display text-3xl font-bold">{isLoading ? '…' : (data?.totalStudents ?? 0) + (data?.totalInstructors ?? 0)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t('admin.overview.studentsAndInstructors')}</p>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? <div className="flex min-h-[200px] items-center justify-center"><Spinner className="h-7 w-7" /></div> : isError || !data ? (
        <Card className="border-destructive/20 bg-destructive/5"><CardContent className="p-6 text-sm text-destructive">{t('admin.overview.loadError')}</CardContent></Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {stats.map((s) => (
              <Card key={s.label} className="group border-border/70 bg-card/80 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
                <CardContent className="p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10 transition group-hover:bg-primary group-hover:text-primary-foreground">
                    <s.icon size={20} />
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">{s.label}</p>
                  <p className="mt-1 font-display text-2xl font-bold tracking-tight">{s.value}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{s.hint}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
            <Card className="border-border/70 bg-card/80">
              <CardHeader className="pb-2"><CardTitle>{t('admin.overview.accountTitle')}</CardTitle></CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Info label={t('common.name')} value={data.userName} />
                <Info label={t('common.email')} value={data.email} dir="ltr" />
                <div className="sm:col-span-2"><Info label={t('common.id')} value={data.id} dir="ltr" /></div>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/80">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle>{t('admin.overview.allBatchesTitle')}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">{t('admin.overview.allBatchesSub')}</p>
                  </div>
                  <Link to="/dashboard/admin/batches"><Button variant="outline" size="sm" className="rounded-full">{t('common.manage')}</Button></Link>
                </div>
              </CardHeader>
              <CardContent>
                {batchesQuery.isLoading ? <Spinner /> : batchesQuery.isError ? (
                  <p className="text-sm text-muted-foreground">{t('admin.overview.batchesLoadError')}</p>
                ) : batches.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">{t('admin.overview.emptyBatchesTitle')}</p>
                    <p className="mt-2">{t('admin.overview.emptyBatchesDesc')}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {batches.map((batch: BatchResponse) => (
                      <div key={batch.id} className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium" dir="auto">{batch.courseTitle}</p>
                            <Badge variant={batch.batchStatus === 'Available' ? 'success' : batch.batchStatus === 'OnGoing' ? 'warning' : 'secondary'}>{labelBatchStatus(batch.batchStatus, language)}</Badge>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1"><Calendar size={13} />{formatDate(batch.startDate, language)}</span>
                            <span className="inline-flex items-center gap-1"><MapPin size={13} /><span dir="auto">{batch.locationName || t('common.tba')}</span></span>
                            <span>{formatPrice(batch.price, 'EGP', language)}</span>
                          </div>
                        </div>
                        <Link to={`/batches/${batch.id}`} className="shrink-0"><Button variant="outline" size="sm" className="rounded-full">{t('common.view')}</Button></Link>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function Info({ label, value, dir }: { label: string; value: string; dir?: 'ltr' | 'rtl' | 'auto' }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground ltr:uppercase">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-foreground" dir={dir ?? 'auto'}>{value}</p>
    </div>
  )
}
