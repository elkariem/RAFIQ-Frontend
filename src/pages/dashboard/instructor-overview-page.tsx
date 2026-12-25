import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BookOpen, CalendarDays, FileText, GraduationCap, PlusCircle, UserCircle2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { instructorService } from '@/services/instructor.service'
import { adminService } from '@/services/admin.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'
import { formatDate } from '@/lib/utils'
import { labelApplicationStatus, labelCourseStatus, labelBatchStatus, labelWorkPreference } from '@/lib/labels'
import { ResolvedImage } from '@/components/shared/resolved-image'

export function InstructorOverviewPage() {
  const { t, language } = useLanguage()
  const dashboardQuery = useQuery({ queryKey: ['instructor-dashboard'], queryFn: adminService.getInstructorDashboard })
  const appQuery = useQuery({ queryKey: ['my-instructor-application'], queryFn: instructorService.getMyApplication, retry: 0 })

  const openResume = async () => {
    try {
      const blob = await instructorService.getMyResumeBlob()
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener,noreferrer')
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (err) {
      toast.error(normalizeApiError(err).message)
    }
  }

  const d = dashboardQuery.data
  const firstName = d?.userName ? d.userName.split(/[\s_]+/)[0] : ''
  const stats = d
    ? [
        { label: t('instructor.overview.coursesLabel'), value: d.totalCourses, icon: BookOpen, hint: t('instructor.overview.coursesHint') },
        { label: t('instructor.overview.batchesLabel'), value: d.totalBatches, icon: CalendarDays, hint: t('instructor.overview.batchesHint') },
        { label: t('instructor.overview.onlineLabel'), value: d.totalOnlineEnrollment, icon: Users, hint: t('instructor.overview.onlineHint') },
        { label: t('admin.overview.batchEnrollments'), value: d.totalBatchEnrollment, icon: GraduationCap, hint: t('instructor.overview.batchEnrollHint') },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 backdrop-blur-sm md:p-8 xl:min-h-[260px] xl:p-10">
        <div className="hero-mesh pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 start-1/3 h-40 w-40 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="section-kicker">{t('instructor.overview.kicker')}</p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl xl:text-6xl">
              {firstName ? t('instructor.overview.welcomeNamed', { name: firstName }) : t('instructor.overview.welcome')}<span className="text-gradient">.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {t('instructor.overview.subtitle')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/dashboard/instructor/courses"><Button size="lg" className="rounded-full px-7"><PlusCircle size={16} />{t('instructor.overview.createCourse')}</Button></Link>
              <Link to="/dashboard/instructor/profile"><Button size="lg" variant="outline" className="rounded-full bg-card/50 px-7"><UserCircle2 size={16} />{t('instructor.overview.editProfile')}</Button></Link>
              <Link to="/courses"><Button size="lg" variant="outline" className="rounded-full bg-card/50 px-7">{t('instructor.overview.browseCourses')} <ArrowRight size={16} className="rtl:rotate-180" /></Button></Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-full sm:max-w-md">
            <div className="rounded-2xl border border-border/70 bg-background/65 p-4 backdrop-blur">
              <div className="flex items-center gap-2 text-primary"><BookOpen size={16} /><span className="text-xs font-medium text-muted-foreground">{t('instructor.overview.coursesLabel')}</span></div>
              <p className="mt-3 font-display text-3xl font-bold">{dashboardQuery.isLoading ? '…' : d?.totalCourses ?? 0}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t('instructor.overview.publishedCourses')}</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/65 p-4 backdrop-blur">
              <div className="flex items-center gap-2 text-primary"><Users size={16} /><span className="text-xs font-medium text-muted-foreground">{t('instructor.overview.learners')}</span></div>
              <p className="mt-3 font-display text-3xl font-bold">{dashboardQuery.isLoading ? '…' : (d?.totalOnlineEnrollment ?? 0) + (d?.totalBatchEnrollment ?? 0)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t('instructor.overview.totalEnrollments')}</p>
            </div>
          </div>
        </div>
      </div>

      {dashboardQuery.isLoading ? <div className="flex min-h-[140px] items-center justify-center"><Spinner className="h-7 w-7" /></div> : dashboardQuery.isError ? (
        <Card className="border-destructive/20 bg-destructive/5"><CardContent className="p-6 text-sm text-destructive">{t('instructor.overview.loadError')}</CardContent></Card>
      ) : d && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
      )}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-border/70 bg-card/80">
          <CardHeader className="pb-2"><CardTitle>{t('instructor.overview.accountTitle')}</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm">
            {d ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Info label={t('common.name')} value={d.userName} />
                <Info label={t('common.email')} value={d.email} dir="ltr" />
                <div className="sm:col-span-2"><Info label={t('common.id')} value={d.id} dir="ltr" /></div>
              </div>
            ) : <p className="text-muted-foreground">{t('instructor.overview.noAccountData')}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              <Link to="/dashboard/instructor/profile"><Button variant="outline" className="rounded-full">{t('instructor.overview.editProfile')}</Button></Link>
              <Link to="/dashboard/instructor/courses"><Button className="rounded-full">{t('instructor.overview.createCourse')}</Button></Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/80">
          <CardHeader className="pb-2"><CardTitle>{t('instructor.overview.applicationTitle')}</CardTitle></CardHeader>
          <CardContent>
            {appQuery.isLoading ? <Spinner /> : appQuery.isError || !appQuery.data ? (
              <div className="rounded-2xl border border-dashed border-border/80 p-8 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{t('instructor.overview.noApplicationTitle')}</p>
                <p className="mt-2">{t('instructor.overview.noApplicationDesc')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-medium">{t('common.status')}</span>
                  <Badge variant={appQuery.data.applicationStauts === 'Approved' ? 'success' : appQuery.data.applicationStauts === 'Rejected' ? 'danger' : 'warning'}>{labelApplicationStatus(appQuery.data.applicationStauts, language)}</Badge>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Info label={t('instructor.overview.jobRole')} value={appQuery.data.jobRole} />
                  <Info label={t('instructor.overview.workPreference')} value={labelWorkPreference(appQuery.data.workPreference, language)} />
                  <div className="sm:col-span-2"><Info label={t('instructor.overview.submittedAt')} value={formatDate(appQuery.data.createdAt, language)} /></div>
                </div>
                <Button variant="outline" className="rounded-full" onClick={openResume}><FileText size={16} />{t('instructor.overview.viewResume')}</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/70 bg-card/80">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>{t('instructor.overview.myCoursesTitle')}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{t('instructor.overview.myCoursesSub')}</p>
          </div>
          <Link to="/dashboard/instructor/courses"><Button variant="outline" className="rounded-full">{t('instructor.overview.manageCourses')}</Button></Link>
        </CardHeader>
        <CardContent>
          {!d ? <p className="text-sm text-muted-foreground">{t('instructor.overview.noCoursesData')}</p> : d.myCourses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/80 p-10 text-center text-sm text-muted-foreground">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><BookOpen size={24} /></div>
              <p className="font-display text-xl font-semibold text-foreground">{t('instructor.overview.emptyCoursesTitle')}</p>
              <p className="mt-2">{t('instructor.overview.emptyCoursesDesc')}</p>
              <Link to="/dashboard/instructor/courses" className="mt-5 inline-block"><Button className="rounded-full">{t('instructor.overview.createCourse')}</Button></Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {d.myCourses.map((course: any) => (
                <div key={course.id} className="overflow-hidden rounded-2xl border border-border/70 bg-card transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <div className="aspect-[16/9] overflow-hidden bg-muted">
                    {course.thumbnail ? <ResolvedImage src={course.thumbnail} alt={course.title} className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><BookOpen /></div>}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={course.onlineCourseStatus === 'Available' ? 'success' : 'secondary'}>{labelCourseStatus(course.onlineCourseStatus, language)}</Badge>
                      <span className="text-xs text-muted-foreground">{course.sections?.length ?? 0} {t('common.sections')}</span>
                    </div>
                    <p className="mt-3 font-display font-semibold leading-snug" dir="auto">{course.title}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground" dir="auto">{course.description}</p>
                    <div className="mt-4">
                      <Link to={`/dashboard/instructor/courses/${course.id}`}>
                        <Button size="sm" className="w-full rounded-full">{t('instructor.overview.manageContent')}</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {d && d.myBatches.length > 0 && (
        <Card className="border-border/70 bg-card/80">
          <CardHeader><CardTitle>{t('instructor.overview.myBatchesTitle')}</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {d.myBatches.map((batch: any) => (
              <div key={batch.id} className="rounded-2xl border border-border/70 bg-background/40 p-5 transition hover:-translate-y-0.5 hover:border-primary/20 hover:bg-accent/30">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium" dir="auto">{batch.courseTitle}</p>
                  <Badge variant={batch.batchStatus === 'Available' ? 'success' : 'secondary'}>{labelBatchStatus(batch.batchStatus, language)}</Badge>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{formatDate(batch.startDate, language)} - {formatDate(batch.endDate, language)}</p>
                <p className="mt-1 text-sm text-muted-foreground" dir="auto">{batch.locationName || t('common.tba')}</p>
                <div className="mt-4">
                  <Link to={`/batches/${batch.id}`}>
                    <Button size="sm" variant="outline" className="w-full rounded-full">{t('instructor.overview.viewBatch')}</Button>
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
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
