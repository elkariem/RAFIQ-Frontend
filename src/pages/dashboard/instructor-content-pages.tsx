import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, CalendarDays, Layers3, MapPin, PlusCircle, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { adminService } from '@/services/admin.service'
import { useLanguage } from '@/app/language-provider'
import { formatDate, formatPrice } from '@/lib/utils'
import { labelCourseStatus, labelBatchStatus } from '@/lib/labels'
import { ResolvedImage } from '@/components/shared/resolved-image'

function PageHeader({ kicker, title, description, action }: { kicker: string; title: React.ReactNode; description: string; action?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 backdrop-blur-sm md:p-8">
      <div className="hero-mesh pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
      <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">{kicker}</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
        </div>
        {action}
      </div>
    </div>
  )
}

export function InstructorMyCoursesPage() {
  const { t, language } = useLanguage()
  const dashboard = useQuery({ queryKey: ['instructor-dashboard'], queryFn: adminService.getInstructorDashboard })
  const courses = dashboard.data?.myCourses ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        kicker={t('instructor.overview.kicker')}
        title={<span className="text-gradient">{t('instructor.myCourses.title')}</span>}
        description={t('instructor.myCourses.subtitle')}
        action={<Link to="/dashboard/instructor/courses"><Button className="rounded-full px-6"><PlusCircle size={16} />{t('instructor.overview.createCourse')}</Button></Link>}
      />

      {dashboard.isLoading ? (
        <div className="flex min-h-[220px] items-center justify-center rounded-[2rem] border border-border/70 bg-card/50"><Spinner className="h-8 w-8" /></div>
      ) : dashboard.isError ? (
        <Card><CardContent className="p-8 text-sm text-muted-foreground">{t('instructor.myCourses.loadError')}</CardContent></Card>
      ) : courses.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><BookOpen size={24} /></div>
          <p className="font-display text-xl font-semibold text-foreground">{t('instructor.overview.emptyCoursesTitle')}</p>
          <p className="mt-2">{t('instructor.overview.emptyCoursesDesc')}</p>
          <Link to="/dashboard/instructor/courses" className="mt-5 inline-block"><Button className="rounded-full">{t('instructor.overview.createCourse')}</Button></Link>
        </CardContent></Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course, i) => (
            <motion.div key={course.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}>
              <Card className="group h-full overflow-hidden border-border/70 bg-card/80 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  {course.thumbnail ? (
                    <ResolvedImage src={course.thumbnail} alt={course.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground"><BookOpen size={30} /></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60" />
                  <div className="absolute start-4 top-4">
                    <Badge variant={course.onlineCourseStatus === 'Available' ? 'success' : 'secondary'} className="backdrop-blur">{labelCourseStatus(course.onlineCourseStatus, language)}</Badge>
                  </div>
                </div>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><Layers3 size={13} />{course.sections?.length ?? 0} {t('common.sections')}</span>
                    <span className="font-display text-base font-bold text-primary">{formatPrice(course.onlineCoursePrice, 'EGP', language)}</span>
                  </div>
                  <h2 className="mt-3 font-display text-lg font-semibold leading-snug" dir="auto">{course.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted-foreground" dir="auto">{course.description}</p>
                  <Link to={`/dashboard/instructor/courses/${course.id}`} className="mt-5 inline-flex">
                    <Button size="sm" className="group/btn rounded-full">
                      {t('instructor.overview.manageContent')} <ArrowRight size={14} className="transition-transform ltr:group-hover/btn:translate-x-1 rtl:rotate-180 rtl:group-hover/btn:-translate-x-1" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export function InstructorMyBatchesPage() {
  const { t, language } = useLanguage()
  const dashboard = useQuery({ queryKey: ['instructor-dashboard'], queryFn: adminService.getInstructorDashboard })
  const batches = dashboard.data?.myBatches ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        kicker={t('instructor.overview.kicker')}
        title={<span className="text-gradient">{t('instructor.myBatches.title')}</span>}
        description={t('instructor.myBatches.subtitle')}
      />

      {dashboard.isLoading ? (
        <div className="flex min-h-[220px] items-center justify-center rounded-[2rem] border border-border/70 bg-card/50"><Spinner className="h-8 w-8" /></div>
      ) : dashboard.isError ? (
        <Card><CardContent className="p-8 text-sm text-muted-foreground">{t('instructor.myBatches.loadError')}</CardContent></Card>
      ) : batches.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><CalendarDays size={24} /></div>
          <p className="font-display text-xl font-semibold text-foreground">{t('instructor.myBatches.emptyTitle')}</p>
          <p className="mt-2">{t('instructor.myBatches.emptyDesc')}</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch, i) => (
            <motion.div key={batch.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}>
              <Card className="group h-full overflow-hidden border-border/70 bg-card/80 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  {batch.thumbnail ? (
                    <ResolvedImage src={batch.thumbnail} alt={batch.courseTitle} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground"><CalendarDays size={30} /></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60" />
                  <div className="absolute start-4 top-4 flex gap-2">
                    <Badge variant={batch.batchStatus === 'Available' ? 'success' : batch.batchStatus === 'OnGoing' ? 'warning' : 'secondary'} className="backdrop-blur">{labelBatchStatus(batch.batchStatus, language)}</Badge>
                    <Badge variant="secondary" className="bg-background/80 text-foreground backdrop-blur">{t('common.round', { round: batch.round })}</Badge>
                  </div>
                </div>
                <CardContent className="p-5">
                  <h2 className="font-display text-lg font-semibold leading-snug" dir="auto">{batch.courseTitle}</h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted-foreground" dir="auto">{batch.description}</p>
                  <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2"><CalendarDays size={14} className="text-primary" /><span>{formatDate(batch.startDate, language)}</span></div>
                    <div className="flex items-center gap-2"><MapPin size={14} className="text-primary" /><span className="truncate" dir="auto">{batch.locationName || t('common.tba')}</span></div>
                    <div className="flex items-center gap-2"><Users size={14} className="text-primary" /><span>{t('common.seatsCount', { capacity: batch.capacity, max: batch.maxCapacity })} • {formatPrice(batch.price, 'EGP', language)}</span></div>
                  </div>
                  <Link to={`/batches/${batch.id}`} className="mt-5 inline-flex">
                    <Button size="sm" variant="outline" className="group/btn rounded-full">
                      {t('instructor.overview.viewBatch')} <ArrowRight size={14} className="transition-transform ltr:group-hover/btn:translate-x-1 rtl:rotate-180 rtl:group-hover/btn:-translate-x-1" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
