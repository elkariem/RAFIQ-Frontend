import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, BookOpen, ChevronRight, Layers3, PlayCircle, Plus, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { categoryService } from '@/services/category.service'
import { adminService } from '@/services/admin.service'
import { courseService } from '@/services/course.service'
import { api, normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'
import { formatDuration, formatPrice } from '@/lib/utils'
import { labelCourseStatus } from '@/lib/labels'
import type { LessonResponse, SectionResponse } from '@/types/domain'
import { ResolvedImage } from '@/components/shared/resolved-image'

export function InstructorCoursesPage() {
  const { t, language } = useLanguage()
  const categories = useQuery({ queryKey: ['categories'], queryFn: categoryService.getCategories })
  const dashboard = useQuery({ queryKey: ['instructor-dashboard'], queryFn: adminService.getInstructorDashboard })

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [createdCourseId, setCreatedCourseId] = useState<number | null>(null)

  const courses = dashboard.data?.myCourses ?? []

  const createCourse = useMutation({
    mutationFn: async () => {
      const priceValue = Number(price)
      if (!Number.isFinite(priceValue) || priceValue < 50) throw new Error(t('instructor.builder.priceMin'))
      const form = new FormData()
      form.append('Title', title)
      form.append('Description', description)
      form.append('OnlineCoursePrice', price)
      form.append('CourseCategoryId', categoryId)
      if (thumbnail) form.append('Thumbnail', thumbnail)
      return api.post('/OnlineCourse/course', form).then((r) => r.data)
    },
    onSuccess: (res: any) => {
      toast.success(t('instructor.builder.createdToast'))
      setTitle('')
      setDescription('')
      setPrice('')
      setCategoryId('')
      setThumbnail(null)
      dashboard.refetch()
      const newId = Number(res?.id)
      if (Number.isFinite(newId) && newId > 0) setCreatedCourseId(newId)
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 backdrop-blur-sm md:p-8">
        <div className="hero-mesh pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative">
          <p className="section-kicker">{t('instructor.overview.kicker')}</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl"><span className="text-gradient">{t('instructor.builder.title')}</span></h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{t('instructor.builder.subtitle')}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="overflow-hidden border-border/70 bg-card/80">
            <CardHeader className="border-b border-border/60 bg-gradient-to-r from-primary/6 via-transparent to-teal-400/6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20"><Plus size={20} /></div>
                <div>
                  <CardTitle>{t('instructor.builder.createTitle')}</CardTitle>
                  <CardDescription>{t('instructor.builder.createDesc')}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {categories.isLoading ? <Spinner /> : (
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!thumbnail) return toast.error(t('instructor.builder.thumbnailRequired')); createCourse.mutate() }}>
                  <div className="space-y-2"><Label>{t('instructor.builder.courseTitle')}</Label><Input className="h-11 rounded-xl" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
                  <div className="space-y-2"><Label>{t('common.description')}</Label><textarea className="min-h-28 w-full rounded-xl border border-input bg-card px-3.5 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/20" value={description} onChange={(e) => setDescription(e.target.value)} required /></div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2"><Label>{t('instructor.builder.priceEgp')}</Label><Input className="h-11 rounded-xl" type="number" min="50" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required /></div>
                    <div className="space-y-2">
                      <Label>{t('common.category')}</Label>
                      <select className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                        <option value="">{t('instructor.builder.selectCategory')}</option>
                        {(categories.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>{t('instructor.builder.thumbnail')}</Label>
                    <input type="file" accept="image/*" className="block w-full text-sm text-muted-foreground file:me-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium" onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)} />
                  </div>
                  <Button type="submit" size="lg" className="rounded-full px-7" disabled={createCourse.isPending}>{createCourse.isPending ? t('instructor.builder.creatingBtn') : t('instructor.builder.createBtn')}</Button>
                </form>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
          <Card className="h-full border-border/70 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BookOpen size={18} className="text-primary" />{t('instructor.builder.yourCoursesTitle')}</CardTitle>
              <CardDescription>{t('instructor.builder.yourCoursesDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              {createdCourseId && (
                <div className="mb-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                  <p className="font-medium">{t('instructor.builder.createdToast')}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t('instructor.builder.openCourseHint')}</p>
                  <Link to={`/dashboard/instructor/courses/${createdCourseId}`}><Button size="sm" className="mt-3 rounded-full">{t('instructor.builder.openCoursePage')}</Button></Link>
                </div>
              )}
              {dashboard.isLoading ? <Spinner /> : dashboard.isError ? (
                <p className="text-sm text-muted-foreground">{t('instructor.builder.loadError')}</p>
              ) : courses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center text-sm text-muted-foreground">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><BookOpen size={24} /></div>
                  <p className="font-medium text-foreground">{t('instructor.builder.emptyTitle')}</p>
                  <p className="mt-2">{t('instructor.builder.emptyDesc')}</p>
                </div>
              ) : (
                <div className="max-h-[520px] space-y-3 overflow-auto pe-1">
                  {courses.map((course, i) => (
                    <motion.div key={course.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.04, 0.25) }}>
                      <Link to={`/dashboard/instructor/courses/${course.id}`} className="group flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/40 p-4 text-start transition hover:border-primary/20 hover:bg-accent/30">
                        <div className="min-w-0">
                          <p className="font-medium leading-snug" dir="auto">{course.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{course.sections?.length ?? 0} {t('common.sections')} • {labelCourseStatus(course.onlineCourseStatus, language)}</p>
                        </div>
                        <ChevronRight size={16} className="shrink-0 text-muted-foreground transition group-hover:text-primary rtl:rotate-180" />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export function InstructorCourseManagePage() {
  const { id } = useParams()
  const { t, language } = useLanguage()
  const qc = useQueryClient()
  const courseId = Number(id)
  const [sectionOpen, setSectionOpen] = useState(false)
  const [lessonSection, setLessonSection] = useState<SectionResponse | null>(null)
  const [sectionTitle, setSectionTitle] = useState('')
  const [isBonus, setIsBonus] = useState(false)
  const [lessonTitle, setLessonTitle] = useState('')
  const [lessonDescription, setLessonDescription] = useState('')
  const [lessonVideo, setLessonVideo] = useState<File | null>(null)
  const [previewLesson, setPreviewLesson] = useState<LessonResponse | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  const dashboard = useQuery({ queryKey: ['instructor-dashboard'], queryFn: adminService.getInstructorDashboard })
  const courses = dashboard.data?.myCourses ?? []
  const course = useMemo(() => courses.find((c) => c.id === courseId), [courses, courseId])

  const refresh = () => {
    dashboard.refetch()
    qc.invalidateQueries({ queryKey: ['featured-courses'] })
  }

  const createSection = useMutation({
    mutationFn: () => {
      if (!course) throw new Error(t('courses.notFoundTitle'))
      return api.post('/OnlineCourse/section', { title: sectionTitle, isBonus, courseId: course.id }).then((r) => r.data)
    },
    onSuccess: () => {
      toast.success(t('instructor.builder.sectionAdded'))
      setSectionOpen(false)
      setSectionTitle('')
      setIsBonus(false)
      refresh()
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const createLesson = useMutation({
    mutationFn: () => {
      if (!lessonSection) throw new Error(t('instructor.builder.sectionsDesc'))
      const form = new FormData()
      form.append('Title', lessonTitle)
      form.append('Description', lessonDescription)
      form.append('SectionId', String(lessonSection.id))
      if (lessonVideo) form.append('Video', lessonVideo)
      return api.post('/OnlineCourse/lesson', form).then((r) => r.data)
    },
    onSuccess: () => {
      toast.success(t('instructor.builder.lessonAdded'))
      setLessonSection(null)
      setLessonTitle('')
      setLessonDescription('')
      setLessonVideo(null)
      refresh()
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  async function openLessonPreview(lesson: LessonResponse) {
    setPreviewLesson(lesson)
    setPreviewUrl(null)
    setPreviewLoading(true)
    try {
      const url = await courseService.getLessonVideo(lesson.id)
      setPreviewUrl(url)
    } catch (e) {
      toast.error(normalizeApiError(e).message)
      setPreviewLesson(null)
    } finally {
      setPreviewLoading(false)
    }
  }

  if (!Number.isFinite(courseId) || courseId <= 0) return <div className="p-6 text-muted-foreground">{t('instructor.builder.invalidCourseId')}</div>
  if (dashboard.isLoading) return <div className="flex min-h-[220px] items-center justify-center"><Spinner className="h-7 w-7" /></div>
  if (!course) return (
    <div className="space-y-4">
      <Link to="/dashboard/instructor/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} className="rtl:rotate-180" />{t('instructor.builder.backToCourses')}
      </Link>
      <Card><CardContent className="p-8 text-sm text-muted-foreground">{t('instructor.builder.notFoundOrDenied')}</CardContent></Card>
    </div>
  )

  const sections = course.sections ?? []

  return (
    <div className="space-y-6">
      <Link to="/dashboard/instructor/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} className="rtl:rotate-180" />{t('instructor.builder.backToCourses')}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-hidden border-border/70 bg-card/80">
          <div className="relative aspect-[16/7] bg-muted">
            {course.thumbnail ? <ResolvedImage src={course.thumbnail} alt={course.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><BookOpen size={36} /></div>}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
            <div className="absolute bottom-5 start-5 text-white">
              <p className="text-sm text-white/80">{t('instructor.builder.onlineMeta', { id: course.courseCategoryId })}</p>
              <h1 className="font-display text-3xl font-bold" dir="auto">{course.title}</h1>
            </div>
          </div>
          <CardContent className="space-y-4 p-6">
            <p className="text-sm leading-7 text-muted-foreground" dir="auto">{course.description}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label={t('common.price')} value={formatPrice(course.onlineCoursePrice || 0, 'EGP', language)} />
              <Info label={t('common.status')} value={labelCourseStatus(course.onlineCourseStatus, language)} />
              <Info label={t('courses.sectionsLabel')} value={String(sections.length)} />
              <Info label={t('common.category')} value={String(course.courseCategoryId)} />
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit border-border/70 bg-card/80">
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>{t('instructor.builder.sectionsTitle')}</CardTitle>
              <CardDescription>{t('instructor.builder.sectionsDesc')}</CardDescription>
            </div>
            <Button className="rounded-full" onClick={() => setSectionOpen(true)}><Plus size={16} />{t('instructor.builder.addSection')}</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {sections.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center text-sm text-muted-foreground">
                <Layers3 className="mx-auto mb-3 text-primary" size={22} />
                {t('instructor.builder.noSections')}
              </div>
            ) : sections.map((section) => {
              const isBonusSection = Boolean((section as any).isBonus ?? (section as any).IsBonus ?? (section as any).isBouns ?? (section as any).bonus)
              return (
                <div
                  key={section.id}
                  className={`rounded-2xl border p-4 text-start transition ${
                    isBonusSection
                      ? 'border-2 border-amber-500/50 border-s-4 border-s-amber-500 bg-gradient-to-br from-amber-500/[0.10] via-amber-400/[0.04] to-transparent shadow-sm shadow-amber-500/10 ring-1 ring-amber-500/20 dark:border-amber-400/45 dark:border-s-amber-400 dark:from-amber-400/[0.14]'
                      : 'border-border/70 bg-background/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {isBonusSection ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-950 shadow-xs dark:bg-amber-400 dark:text-slate-950">
                            <Sparkles size={11} />
                            {t('common.bonusBadgeShort')}
                          </span>
                        ) : (
                          <Layers3 size={16} className="shrink-0 text-primary" />
                        )}
                        <span className="font-medium" dir="auto">{section.title}</span>
                      </div>
                      <p className={`mt-1 text-xs ${isBonusSection ? 'font-medium text-amber-800/80 dark:text-amber-300/80' : 'text-muted-foreground'}`}>
                        {t('instructor.builder.lessonsClickHint', { count: section.lessons?.length ?? 0 })}
                      </p>
                    </div>
                    <Button type="button" variant="ghost" size="sm" className="rounded-full" onClick={() => setLessonSection(section)}>
                      <Plus size={16} className={isBonusSection ? 'text-amber-600 dark:text-amber-300' : 'text-primary'} />
                      <span className="sr-only">{t('instructor.builder.addLessonModalTitle')}</span>
                    </Button>
                  </div>
                  {(section.lessons?.length ?? 0) > 0 && (
                    <div className={`mt-3 space-y-2 border-t pt-3 ${isBonusSection ? 'border-amber-500/20' : 'border-border/60'}`}>
                      {section.lessons.map((lesson) => (
                        <button key={lesson.id} type="button" onClick={() => openLessonPreview(lesson)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition hover:bg-accent/40 hover:text-foreground">
                          <PlayCircle size={14} className={`shrink-0 ${isBonusSection ? 'text-amber-600 dark:text-amber-300' : 'text-primary'}`} />
                          <span className="truncate text-foreground/80" dir="auto">{lesson.title}</span>
                          <span className="ms-auto shrink-0 text-xs">{lesson.durationInSeconds > 0 ? formatDuration(lesson.durationInSeconds, language) : '—'}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      {sectionOpen && (
        <Modal title={t('instructor.builder.addSectionModalTitle')} description={t('instructor.builder.forCourse', { title: course.title })} onClose={() => setSectionOpen(false)}>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); createSection.mutate() }}>
            <div className="space-y-2"><Label>{t('instructor.builder.sectionTitleLabel')}</Label><Input className="h-11 rounded-xl" value={sectionTitle} onChange={(e) => setSectionTitle(e.target.value)} required placeholder={t('instructor.builder.sectionTitlePlaceholder')} /></div>
            <label className="flex cursor-pointer select-none items-center gap-3 rounded-xl border border-border/70 bg-muted/20 px-4 py-3 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-primary" checked={isBonus} onChange={(e) => setIsBonus(e.target.checked)} />
              <span>
                <span className="font-medium text-foreground">{t('instructor.builder.markBonus')}</span>
                <span className="block text-xs text-muted-foreground">{t('instructor.builder.markBonusHint')}</span>
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setSectionOpen(false)}>{t('common.cancel')}</Button>
              <Button type="submit" className="rounded-full" disabled={createSection.isPending}>{createSection.isPending ? t('instructor.builder.adding') : t('instructor.builder.addSection')}</Button>
            </div>
          </form>
        </Modal>
      )}

      {previewLesson && (
        <Modal title={previewLesson.title} description={t('instructor.builder.videoPreviewDesc')} onClose={() => { setPreviewLesson(null); setPreviewUrl(null) }}>
          <div className="space-y-4">
            <div className="aspect-video overflow-hidden rounded-2xl border border-border bg-black">
              {previewLoading ? (
                <div className="flex h-full items-center justify-center"><Spinner className="h-7 w-7" /></div>
              ) : previewUrl ? (
                <video src={previewUrl} controls autoPlay className="h-full w-full" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{t('instructor.builder.videoUnavailable')}</div>
              )}
            </div>
            <div className="flex justify-end">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => { setPreviewLesson(null); setPreviewUrl(null) }}>{t('common.close')}</Button>
            </div>
          </div>
        </Modal>
      )}

      {lessonSection && (
        <Modal title={t('instructor.builder.addLessonModalTitle')} description={t('instructor.builder.forSection', { title: lessonSection.title })} onClose={() => setLessonSection(null)}>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!lessonVideo) return toast.error(t('instructor.builder.videoRequired')); createLesson.mutate() }}>
            <div className="space-y-2"><Label>{t('instructor.builder.lessonTitleLabel')}</Label><Input className="h-11 rounded-xl" value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} required /></div>
            <div className="space-y-2"><Label>{t('common.description')}</Label><textarea className="min-h-24 w-full rounded-xl border border-input bg-card px-3.5 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/20" value={lessonDescription} onChange={(e) => setLessonDescription(e.target.value)} required /></div>
            <div className="space-y-2">
              <Label>{t('instructor.builder.videoLabel')}</Label>
              <input type="file" accept="video/*" className="block w-full text-sm text-muted-foreground file:me-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium" onChange={(e) => setLessonVideo(e.target.files?.[0] ?? null)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setLessonSection(null)}>{t('common.cancel')}</Button>
              <Button type="submit" className="rounded-full" disabled={createLesson.isPending}>{createLesson.isPending ? t('instructor.builder.adding') : t('instructor.builder.addLesson')}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

function Modal({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: React.ReactNode }) {
  const { t } = useLanguage()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg rounded-[1.75rem] border border-border/70 bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
          <button type="button" className="rounded-lg p-2 text-muted-foreground hover:bg-muted" onClick={onClose} aria-label={t('common.close')}><X size={18} /></button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground ltr:uppercase">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground" dir="auto">{value}</p>
    </div>
  )
}
