import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, CalendarDays, MapPin, PlayCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { adminService } from '@/services/admin.service'
import { useLanguage } from '@/app/language-provider'
import { labelBatchStatus, labelCourseStatus } from '@/lib/labels'
import { formatDate } from '@/lib/utils'
import { ResolvedImage } from '@/components/shared/resolved-image'

export function StudentLearningPage({ basePath = '/dashboard/student/courses' }: { basePath?: string }) {
  const { t, language } = useLanguage()
  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: adminService.getStudentDashboard,
    staleTime: 0,
    refetchOnMount: 'always',
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('nav.studentDashboard')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('student.learning.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('student.learning.subtitle')}</p>
      </div>

      {(isLoading || (isFetching && !data)) ? <div className="flex min-h-[220px] items-center justify-center"><Spinner className="h-7 w-7" /></div> : isError ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('student.learning.loadError')}</CardContent></Card>
      ) : !data ? (
        <div className="flex min-h-[220px] items-center justify-center"><Spinner className="h-7 w-7" /></div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">{t('student.learning.onlineEnrollments')}</p><p className="mt-2 font-display text-3xl font-bold">{data.totalOnlineEnrollment}</p></CardContent></Card>
            <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">{t('student.learning.batchEnrollments')}</p><p className="mt-2 font-display text-3xl font-bold">{data.totalBatchEnrollment}</p></CardContent></Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>{t('student.learning.myOnlineTitle')}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{t('student.learning.myOnlineSub')}</p>
              </div>
              <Link to="/courses"><Button variant="outline" size="sm">{t('student.learning.browseCourses')}</Button></Link>
            </CardHeader>
            <CardContent>
              {data.myCourses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary"><BookOpen size={22} /></div>
                  <p className="mt-4 font-medium">{t('student.learning.emptyOnlineTitle')}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{t('student.learning.emptyOnlineDesc')}</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {data.myCourses.map((course) => (
                    <Link key={course.id} to={`${basePath}/${course.id}`} className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/20 hover:shadow-soft">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                          <BookOpen size={22} />
                        </div>
                        <Badge variant={course.onlineCourseStatus === 'Available' ? 'success' : 'secondary'}>{labelCourseStatus(course.onlineCourseStatus, language)}</Badge>
                      </div>
                      <p className="mt-4 font-display text-lg font-semibold leading-snug" dir="auto">{course.title}</p>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground" dir="auto">{course.description}</p>
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-4 text-sm">
                        <span className="text-muted-foreground">{course.sections?.length ?? 0} {t('common.sections')}</span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-primary">{t('student.learning.continue')} <PlayCircle size={15} /></span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>{t('student.learning.myBatchesTitle')}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{t('student.learning.myBatchesSub')}</p>
              </div>
              <Link to="/courses?type=batch"><Button variant="outline" size="sm">{t('student.learning.browseBatches')}</Button></Link>
            </CardHeader>
            <CardContent>
              {data.myBatches.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary"><CalendarDays size={22} /></div>
                  <p className="mt-4 font-medium">{t('student.learning.emptyBatchesTitle')}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{t('student.learning.emptyBatchesDesc')}</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.myBatches.map((batch) => (
                    <Link key={batch.id} to={`/batches/${batch.id}`} className="group overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-soft">
                      <div className="grid sm:grid-cols-[160px_1fr]">
                        <div className="aspect-[16/10] bg-muted sm:aspect-auto">
                          {batch.thumbnail ? <ResolvedImage src={batch.thumbnail} alt={batch.courseTitle} className="h-full w-full object-cover" loading="lazy" /> : null}
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={batch.batchStatus === 'Available' ? 'success' : 'secondary'}>{labelBatchStatus(batch.batchStatus, language)}</Badge>
                            <span className="text-xs text-muted-foreground">{t('common.round', { round: batch.round })}</span>
                          </div>
                          <p className="mt-2 font-display font-semibold leading-snug" dir="auto">{batch.courseTitle}</p>
                          <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                            <p className="flex items-center gap-1.5"><CalendarDays size={13} />{formatDate(batch.startDate, language)} - {formatDate(batch.endDate, language)}</p>
                            <p className="flex items-center gap-1.5"><MapPin size={13} /><span dir="auto">{batch.locationName || t('common.tba')}</span></p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
