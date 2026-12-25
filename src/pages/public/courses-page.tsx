import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { ArrowRight, BookOpen, Calendar, Clock, MapPin, Search, Sparkles, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { courseService } from '@/services/course.service'
import { batchService } from '@/services/batch.service'
import { categoryService } from '@/services/category.service'
import { adminService } from '@/services/admin.service'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { formatDate, formatPrice } from '@/lib/utils'
import { labelBatchStatus, labelCourseStatus } from '@/lib/labels'
import type { BatchResponse, OnlineCourseResponse } from '@/types/domain'
import { ResolvedImage } from '@/components/shared/resolved-image'

type Tab = 'online' | 'batches'

export function CoursesPage() {
  const [params] = useSearchParams()
  const { t } = useLanguage()
  const initialCategory = params.get('categoryId')
  const [tab, setTab] = useState<Tab>(params.get('type') === 'batch' ? 'batches' : 'online')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [categoryId, setCategoryId] = useState<number | undefined>(initialCategory ? Number(initialCategory) : undefined)
  const [pageIndex, setPageIndex] = useState(1)
  const pageSize = 6
  const { isAuthenticated, hasRole } = useAuth()

  useEffect(() => {
    const c = params.get('categoryId')
    setCategoryId(c ? Number(c) : undefined)
    if (params.get('type') === 'batch') setTab('batches')
    setPageIndex(1)
  }, [params])

  const categories = useQuery({ queryKey: ['categories'], queryFn: categoryService.getCategories })
  const studentDashboard = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: adminService.getStudentDashboard,
    enabled: isAuthenticated && hasRole('Student'),
  })
  const enrolledCourseIds = new Set((studentDashboard.data?.myCourses ?? []).map((c) => c.id))
  const enrolledBatchIds = new Set((studentDashboard.data?.myBatches ?? []).map((b) => b.id))

  const coursesQuery = useQuery({
    queryKey: ['courses', { search, categoryId, pageIndex, pageSize }],
    queryFn: async () => {
      try { return await courseService.getCourses({ search: search || undefined, courseCategoryId: categoryId, pageIndex, pageSize }) }
      catch (e) { if (isAxiosError(e) && e.response?.status === 404) return { pageIndex, pageSize, count: 0, data: [] as OnlineCourseResponse[] }; throw e }
    },
    enabled: tab === 'online',
  })

  const batchesQuery = useQuery({
    queryKey: ['batches', { search, categoryId, pageIndex, pageSize }],
    queryFn: async () => {
      try { return await batchService.getBatches({ search: search || undefined, courseCategoryId: categoryId, pageIndex, pageSize }) }
      catch (e) { if (isAxiosError(e) && e.response?.status === 404) return { pageIndex, pageSize, count: 0, data: [] as BatchResponse[] }; throw e }
    },
    enabled: tab === 'batches',
  })

  const active = tab === 'online' ? coursesQuery : batchesQuery
  const items = (active.data?.data ?? []) as Array<OnlineCourseResponse | BatchResponse>
  const total = active.data?.count ?? 0
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPageIndex(1)
    setSearch(searchInput.trim())
  }

  const switchTab = (next: Tab) => {
    setTab(next)
    setPageIndex(1)
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/70 hero-mesh">
        <div className="pointer-events-none absolute -end-16 top-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl animate-blob" />
        <div className="pointer-events-none absolute start-10 top-10 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl animate-blob" style={{ animationDelay: '3s' }} />
        <div className="container-app relative py-14 md:py-20">
          <div className="max-w-3xl">
            <p className="section-kicker">{t('courses.kicker')}</p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              {t('courses.titleStart')} <span className="text-gradient">{t('courses.titleHighlight')}</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{t('courses.subtitle')}</p>
          </div>

          <div className="mt-10 rounded-[1.75rem] border border-border/70 bg-card/70 p-3 shadow-[var(--shadow)] backdrop-blur-xl md:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="inline-flex rounded-2xl bg-muted/80 p-1">
                <button type="button" onClick={() => switchTab('online')} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === 'online' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:text-foreground'}`}>{t('courses.onlineTab')}</button>
                <button type="button" onClick={() => switchTab('batches')} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === 'batches' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:text-foreground'}`}>{t('courses.batchesTab')}</button>
              </div>
              <form onSubmit={onSearch} className="flex w-full flex-col gap-2 lg:max-w-2xl lg:flex-row">
                <div className="relative flex-1">
                  <Search size={16} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input className="h-12 rounded-xl bg-background/70 ps-10" placeholder={t('courses.searchPlaceholder')} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                </div>
                <select
                  className="h-12 rounded-xl border border-input bg-background/70 px-4 text-sm text-foreground"
                  value={categoryId ?? ''}
                  onChange={(e) => { setPageIndex(1); setCategoryId(e.target.value ? Number(e.target.value) : undefined) }}
                >
                  <option value="">{t('courses.allCategories')}</option>
                  {(categories.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <Button type="submit" size="lg" className="rounded-xl">{t('common.search')}</Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="container-app py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">{tab === 'online' ? t('courses.onlineSub') : t('courses.batchesSub')}</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {tab === 'online' ? t('courses.onlineTab') : t('courses.batchesTab')}
            </h2>
          </div>
          <p className="rounded-full border border-border/70 bg-card/70 px-4 py-2 text-sm text-muted-foreground">{t('common.results', { count: total })}</p>
        </div>

        {active.isLoading ? (
          <div className="flex min-h-[220px] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>
        ) : active.isError ? (
          <Card className="border-border/70 bg-card/70"><CardContent className="p-10 text-center"><p className="font-medium">{t('courses.loadError', { type: tab === 'online' ? t('common.courses') : t('common.batches') })}</p><p className="mt-2 text-sm text-muted-foreground">{t('courses.tryAgain')}</p></CardContent></Card>
        ) : items.length === 0 ? (
          <Card className="border-border/70 bg-card/70">
            <CardContent className="flex flex-col items-center p-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary"><Sparkles /></div>
              <p className="mt-5 font-display text-2xl font-bold">{t('courses.emptyTitle')}</p>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{t('courses.emptySubtitle')}</p>
              <Button variant="outline" className="mt-6 rounded-full" onClick={() => { setSearch(''); setSearchInput(''); setCategoryId(undefined); setPageIndex(1) }}>{t('common.clearFilters')}</Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {tab === 'online'
                ? (items as OnlineCourseResponse[]).map((c) => <CourseCard key={c.id} course={c} enrolled={enrolledCourseIds.has(c.id)} />)
                : (items as BatchResponse[]).map((b) => <BatchCard key={b.id} batch={b} enrolled={enrolledBatchIds.has(b.id)} />)}
            </div>
            <div className="mt-10 flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card/60 px-4 py-3 backdrop-blur">
              <p className="text-sm text-muted-foreground">{t('common.pageOfTotal', { page: active.data?.pageIndex ?? pageIndex, total: totalPages, count: total })}</p>
              <div className="flex gap-2">
                <Button variant="outline" className="rounded-full" disabled={pageIndex <= 1} onClick={() => setPageIndex((p) => p - 1)}>{t('common.previous')}</Button>
                <Button variant="outline" className="rounded-full" disabled={pageIndex >= totalPages} onClick={() => setPageIndex((p) => p + 1)}>{t('common.next')}</Button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

function CourseCard({ course, enrolled }: { course: OnlineCourseResponse; enrolled?: boolean }) {
  const { t, language } = useLanguage()
  return (
    <Card className="group overflow-hidden border-border/70 bg-card/80 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {course.thumbnail ? (
          <ResolvedImage src={course.thumbnail} alt={course.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground"><BookOpen size={30} /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60" />
        <div className="absolute start-4 top-4 flex gap-2">
          <Badge variant={course.onlineCourseStatus === 'Available' ? 'success' : 'secondary'} className="backdrop-blur">
            {labelCourseStatus(course.onlineCourseStatus, language)}
          </Badge>
          {enrolled && <Badge className="bg-emerald-500/90 text-white backdrop-blur">{t('common.enrolled')}</Badge>}
        </div>
      </div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">{course.sections?.length ?? 0} {t('common.sections')}</span>
          <span className="font-display text-xl font-bold text-primary">{formatPrice(course.onlineCoursePrice, 'EGP', language)}</span>
        </div>
        <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight" dir="auto">{course.title}</h3>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground" dir="auto">{course.description || t('courses.defaultCourseDesc')}</p>
        <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
          <span className="text-sm text-muted-foreground">{t('common.by', { name: t('brand.instructorName') })}</span>
          <Link to={`/courses/${course.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition group-hover:gap-2.5">
            {t('courses.viewCourse')} <ArrowRight size={15} className="rtl:rotate-180" />
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function BatchCard({ batch, enrolled }: { batch: BatchResponse; enrolled?: boolean }) {
  const { t, language } = useLanguage()
  return (
    <Card className="group overflow-hidden border-border/70 bg-card/80 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {batch.thumbnail ? (
          <ResolvedImage src={batch.thumbnail} alt={batch.courseTitle} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground"><Users size={30} /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60" />
        <div className="absolute start-4 top-4 flex gap-2">
          <Badge variant={batch.batchStatus === 'Available' ? 'success' : batch.batchStatus === 'OnGoing' ? 'warning' : 'secondary'} className="backdrop-blur">
            {labelBatchStatus(batch.batchStatus, language)}
          </Badge>
          {enrolled && <Badge className="bg-emerald-500/90 text-white backdrop-blur">{t('common.enrolled')}</Badge>}
        </div>
      </div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">{t('common.round', { round: batch.round })}</span>
          <span className="font-display text-xl font-bold text-primary">{formatPrice(batch.price, 'EGP', language)}</span>
        </div>
        <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight" dir="auto">{batch.courseTitle}</h3>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground" dir="auto">{batch.description || t('courses.defaultBatchDesc')}</p>
        <div className="mt-5 space-y-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-2"><MapPin size={14} className="text-primary" /><span dir="auto">{batch.locationName || t('common.tba')}</span></p>
          <p className="flex items-center gap-2"><Calendar size={14} className="text-primary" /><span>{formatDate(batch.startDate, language)} - {formatDate(batch.endDate, language)}</span></p>
          <p className="flex items-center gap-2"><Clock size={14} className="text-primary" /><span>{t('courses.schedulesCount', { count: batch.batchSchedules?.length ?? 0 })}</span></p>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
          <span className="text-sm text-muted-foreground">{t('common.by', { name: t('brand.instructorName') })}</span>
          <Link to={`/batches/${batch.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition group-hover:gap-2.5">
            {t('courses.viewBatch')} <ArrowRight size={15} className="rtl:rotate-180" />
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
