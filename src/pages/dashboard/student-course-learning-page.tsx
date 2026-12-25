import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { AlertCircle, ArrowLeft, BookOpen, CheckCircle2, ChevronDown, Circle, PlayCircle, RotateCcw, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { adminService } from '@/services/admin.service'
import { courseService } from '@/services/course.service'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { normalizeApiError } from '@/services/api-client'
import { cn, formatDuration } from '@/lib/utils'
import type { LessonResponse, SectionResponse } from '@/types/domain'

type LocalState = { completedLessonIds: number[]; lastLessonId?: number }

function progressKey(userId: string, courseId: number) {
  return `rafiq-learning-${userId}-${courseId}`
}
function loadLocal(userId: string, courseId: number): LocalState {
  try {
    const raw = localStorage.getItem(progressKey(userId, courseId))
    if (!raw) return { completedLessonIds: [] }
    const parsed = JSON.parse(raw)
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      lastLessonId: typeof parsed.lastLessonId === 'number' ? parsed.lastLessonId : undefined,
    }
  } catch { return { completedLessonIds: [] } }
}
function saveLocal(userId: string, courseId: number, state: LocalState) {
  localStorage.setItem(progressKey(userId, courseId), JSON.stringify(state))
}

export function StudentCourseLearningPage({ backTo = '/dashboard/student/courses' }: { backTo?: string }) {
  const { id } = useParams()
  const courseId = Number(id)
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const qc = useQueryClient()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const lastSavedSecond = useRef<number>(-1)
  const resumedLessonId = useRef<number | null>(null)

  const dashboardQuery = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: adminService.getStudentDashboard,
    staleTime: 0,
    refetchOnMount: 'always',
  })

  const courseQuery = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => courseService.getCourse(courseId),
    enabled: Number.isFinite(courseId) && courseId > 0,
  })

  const progressQuery = useQuery({
    queryKey: ['student-course-progress', courseId],
    queryFn: async () => {
      try {
        return await courseService.getStudentCourseProgress(courseId)
      } catch (e: any) {
        if (e?.response?.status === 404) return null
        throw e
      }
    },
    enabled: Number.isFinite(courseId) && courseId > 0,
  })

  const dashboardCourse = (dashboardQuery.data?.myCourses ?? []).find((c) => c.id === courseId)
  const course = dashboardCourse ?? courseQuery.data
  const sections = (course?.sections ?? []) as SectionResponse[]
  const allLessons = useMemo(
    () => sections.flatMap((s) => (s.lessons ?? []).map((l) => ({ lesson: l as LessonResponse, section: s }))),
    [sections],
  )

  const [local, setLocal] = useState<LocalState>(() =>
    user?.id && Number.isFinite(courseId) ? loadLocal(user.id, courseId) : { completedLessonIds: [] }
  )
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null)
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({})
  const [playbackError, setPlaybackError] = useState(false)

  useEffect(() => {
    if (!user?.id || !Number.isFinite(courseId)) return
    setLocal(loadLocal(user.id, courseId))
  }, [user?.id, courseId])

  useEffect(() => {
    if (sections.length === 0) return
    setOpenSections((prev) => {
      const next = { ...prev }
      for (const s of sections) if (next[s.id] === undefined) next[s.id] = true
      return next
    })
  }, [sections])

  useEffect(() => {
    if (allLessons.length === 0) return
    if (selectedLessonId && allLessons.some((x) => x.lesson.id === selectedLessonId)) return
    const last = local.lastLessonId ? allLessons.find((x) => x.lesson.id === local.lastLessonId) : undefined
    setSelectedLessonId((last ?? allLessons[0]).lesson.id)
  }, [allLessons, local.lastLessonId, selectedLessonId])

  const selected = allLessons.find((x) => x.lesson.id === selectedLessonId) ?? null
  const selectedIsBonus = selected
    ? Boolean((selected.section as any).isBonus ?? (selected.section as any).IsBonus ?? (selected.section as any).isBouns ?? (selected.section as any).bonus)
    : false

  // Authorized lesson video URL fetched via GET /api/v1/OnlineCourse/lessons/{lessonId}/video
  const videoQuery = useQuery({
    queryKey: ['lesson-video', selectedLessonId],
    queryFn: () => courseService.getLessonVideo(selectedLessonId!),
    enabled: !!selectedLessonId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: (failureCount, err) => {
      if (err instanceof Error && err.message === 'INVALID_VIDEO_URL') return false
      if (isAxiosError(err)) {
        const status = err.response?.status
        if (status === 401 || status === 403 || status === 404 || status === 400) return false
      }
      return failureCount < 1
    },
  })

  const lessonProgressQuery = useQuery({
    queryKey: ['student-lesson-progress', selectedLessonId],
    queryFn: async () => {
      try {
        return await courseService.getStudentLessonProgress(selectedLessonId!)
      } catch (e: any) {
        if (e?.response?.status === 404) return null
        throw e
      }
    },
    enabled: !!selectedLessonId,
    retry: 0,
  })

  // Reset playback error & resume tracker when lesson or URL changes
  useEffect(() => {
    setPlaybackError(false)
    resumedLessonId.current = null
  }, [selectedLessonId, videoQuery.data])

  // Sync local completed cache from backend lesson progress
  useEffect(() => {
    const lp = lessonProgressQuery.data
    if (!lp || !user?.id || !Number.isFinite(courseId)) return
    setLocal((prev) => {
      const set = new Set(prev.completedLessonIds)
      if (lp.isCompleted) set.add(lp.lessonId)
      else set.delete(lp.lessonId)
      const next = { ...prev, completedLessonIds: Array.from(set) }
      saveLocal(user.id, courseId, next)
      return next
    })
  }, [lessonProgressQuery.data, user?.id, courseId])

  const seekToSavedPosition = () => {
    const lp = lessonProgressQuery.data
    const v = videoRef.current
    if (!lp || !v || !selectedLessonId) return
    if (resumedLessonId.current === selectedLessonId) return
    if (typeof lp.lastPositionInSeconds === 'number' && lp.lastPositionInSeconds > 0) {
      if (Math.abs(v.currentTime - lp.lastPositionInSeconds) > 2) {
        try { v.currentTime = lp.lastPositionInSeconds } catch { /* ignore */ }
        lastSavedSecond.current = Math.floor(lp.lastPositionInSeconds)
      }
      resumedLessonId.current = selectedLessonId
    }
  }

  useEffect(() => {
    if (videoQuery.data && lessonProgressQuery.data) {
      seekToSavedPosition()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonProgressQuery.data, videoQuery.data, selectedLessonId])

  const markMutation = useMutation({
    mutationFn: (payload: { lessonId: number; isCompleted: boolean }) => courseService.markLessonCompleted(payload),
    onSuccess: (_msg, vars) => {
      toast.success(vars.isCompleted ? t('student.coursePlayer.markedCompleted') : t('student.coursePlayer.markedIncomplete'))
      qc.invalidateQueries({ queryKey: ['student-course-progress', courseId] })
      qc.invalidateQueries({ queryKey: ['student-lesson-progress', vars.lessonId] })
      if (user?.id) {
        setLocal((prev) => {
          const set = new Set(prev.completedLessonIds)
          if (vars.isCompleted) set.add(vars.lessonId); else set.delete(vars.lessonId)
          const next = { ...prev, completedLessonIds: Array.from(set) }
          saveLocal(user.id, courseId, next)
          return next
        })
      }
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const autoSaveMutation = useMutation({
    mutationFn: (payload: { lessonId: number; currentTimeInSeconds: number }) => courseService.autoSaveLessonProgress(payload),
    onSuccess: (_msg, vars) => {
      qc.invalidateQueries({ queryKey: ['student-lesson-progress', vars.lessonId] })
      qc.invalidateQueries({ queryKey: ['student-course-progress', courseId] })
    },
  })

  const setLesson = (lessonId: number) => {
    if (lessonId === selectedLessonId) return
    if (videoRef.current) {
      videoRef.current.pause()
    }
    setPlaybackError(false)
    resumedLessonId.current = null
    setSelectedLessonId(lessonId)
    lastSavedSecond.current = -1
    if (!user?.id || !Number.isFinite(courseId)) return
    const next = { ...local, lastLessonId: lessonId }
    setLocal(next)
    saveLocal(user.id, courseId, next)
  }

  const clampSeconds = (sec: number) => {
    const max = selected?.lesson.durationInSeconds
    if (typeof max === 'number' && max > 0) return Math.min(sec, max)
    return sec
  }

  const handleTimeUpdate = () => {
    const v = videoRef.current
    if (!v || !selectedLessonId) return
    const sec = clampSeconds(Math.floor(v.currentTime))
    if (sec < 0) return
    if (Math.abs(sec - lastSavedSecond.current) < 15) return
    lastSavedSecond.current = sec
    autoSaveMutation.mutate({ lessonId: selectedLessonId, currentTimeInSeconds: sec })
  }

  const handlePause = () => {
    const v = videoRef.current
    if (!v || !selectedLessonId) return
    const sec = clampSeconds(Math.floor(v.currentTime))
    if (sec < 0) return
    lastSavedSecond.current = sec
    autoSaveMutation.mutate({ lessonId: selectedLessonId, currentTimeInSeconds: sec })
  }

  const getVideoErrorMessage = (): string => {
    if (playbackError) return t('student.coursePlayer.videoPlaybackError')
    const err = videoQuery.error
    if (err instanceof Error && err.message === 'INVALID_VIDEO_URL') {
      return t('student.coursePlayer.videoInvalidUrl')
    }
    if (isAxiosError(err)) {
      const status = err.response?.status
      if (status === 401) return t('student.coursePlayer.videoUnauthorized')
      if (status === 403) return t('student.coursePlayer.videoForbidden')
      if (status === 404) {
        const normalized = normalizeApiError(err)
        return normalized.message || t('student.coursePlayer.videoNotFound')
      }
      return normalizeApiError(err).message
    }
    return t('student.coursePlayer.videoNotFound')
  }

  const totalLessons = progressQuery.data?.totalLessons ?? allLessons.length
  const completedCount = progressQuery.data?.totalLessonCompleted ?? local.completedLessonIds.filter((lid) => allLessons.some((x) => x.lesson.id === lid)).length
  const progressPercent = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100)

  if (!Number.isFinite(courseId) || courseId <= 0) return <div className="p-6 text-muted-foreground">{t('student.coursePlayer.invalidCourse')}</div>

  const loading = dashboardQuery.isLoading || (courseQuery.isLoading && !dashboardCourse)
  if (loading) return <div className="flex min-h-[260px] items-center justify-center"><Spinner className="h-7 w-7" /></div>
  if (!course) {
    return (
      <div className="space-y-4">
        <Link to={backTo} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} className="rtl:rotate-180" />{t('student.coursePlayer.backToMyCourses')}
        </Link>
        <Card><CardContent className="p-8 text-sm text-muted-foreground">{t('student.coursePlayer.loadError')}</CardContent></Card>
      </div>
    )
  }

  const selectedVideoUrl = videoQuery.data ?? null
  const isVideoLoading = !!selected && (videoQuery.isLoading || videoQuery.isFetching) && !selectedVideoUrl
  const hasVideoError = !!selected && (videoQuery.isError || playbackError)
  const selectedCompleted = selectedLessonId ? (lessonProgressQuery.data?.isCompleted ?? local.completedLessonIds.includes(selectedLessonId)) : false

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={backTo} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} className="rtl:rotate-180" />{t('student.coursePlayer.backToMyCourses')}
        </Link>
      </div>

      <Card className="overflow-hidden border-border/70 bg-card/80">
        <CardContent className="p-0">
          <div className="relative overflow-hidden p-6 md:p-7">
            <div className="hero-mesh pointer-events-none absolute inset-0 opacity-60" />
            <div className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full bg-primary/15 blur-3xl" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <p className="section-kicker">{t('student.coursePlayer.progressKicker')}</p>
                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl" dir="auto">{course.title}</h1>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground" dir="auto">{course.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:w-auto sm:min-w-[280px]">
                <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 backdrop-blur">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground ltr:uppercase">{t('student.coursePlayer.completed')}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-primary">{completedCount}<span className="text-base text-muted-foreground">/{totalLessons}</span></p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 backdrop-blur">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground ltr:uppercase">{t('student.coursePlayer.progress')}</p>
                  <p className="mt-1 font-display text-2xl font-bold">{progressPercent}%</p>
                </div>
              </div>
            </div>
            <div className="relative mt-6">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">{t('student.coursePlayer.keepGoing')}</span>
                <span className="font-medium text-foreground">{progressPercent}%</span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted/80 ring-1 ring-border/60">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-teal-400 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_0.85fr]">
        <div className="space-y-4">
          <Card className={cn('overflow-hidden bg-card/80', selectedIsBonus ? 'border-2 border-amber-500/45 shadow-md shadow-amber-500/10' : 'border-border/70')}>
            <div className="relative aspect-video bg-black/95">
              {selected ? (
                isVideoLoading ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-950 via-slate-900 to-primary/20 p-8 text-center text-white">
                    <Spinner className="h-9 w-9 text-primary" />
                    <p className="text-sm font-medium text-white/85">{t('student.coursePlayer.loadingVideo')}</p>
                    <p className="max-w-md truncate text-xs text-white/55" dir="auto">{selected.lesson.title}</p>
                  </div>
                ) : hasVideoError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-slate-950 via-slate-900 to-destructive/20 p-8 text-center text-white">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/20 text-red-300 ring-1 ring-red-400/30">
                      <AlertCircle size={28} />
                    </div>
                    <div>
                      <p className="font-display text-xl font-semibold">{t('student.coursePlayer.videoErrorTitle')}</p>
                      <p className="mt-2 max-w-lg text-sm leading-6 text-white/75">{getVideoErrorMessage()}</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      onClick={() => {
                        setPlaybackError(false)
                        videoQuery.refetch()
                      }}
                    >
                      <RotateCcw size={15} />
                      {t('common.retry')}
                    </Button>
                  </div>
                ) : selectedVideoUrl ? (
                  <video
                    key={`${selected.lesson.id}-${selectedVideoUrl}`}
                    ref={videoRef}
                    className="h-full w-full"
                    controls
                    autoPlay
                    playsInline
                    src={selectedVideoUrl}
                    onLoadedMetadata={seekToSavedPosition}
                    onCanPlay={(e) => {
                      const playPromise = e.currentTarget.play()
                      if (playPromise && typeof playPromise.catch === 'function') {
                        playPromise.catch(() => { /* ignore browser autoplay block */ })
                      }
                    }}
                    onTimeUpdate={handleTimeUpdate}
                    onPause={handlePause}
                    onError={() => setPlaybackError(true)}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-950 via-slate-900 to-primary/20 p-8 text-center text-white">
                    <Spinner className="h-9 w-9 text-primary" />
                    <p className="text-sm font-medium text-white/85">{t('student.coursePlayer.loadingVideo')}</p>
                  </div>
                )
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-slate-950 via-slate-900 to-primary/20 p-8 text-center text-white">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <BookOpen size={30} />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-semibold">{t('student.coursePlayer.readyTitle')}</p>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">{t('student.coursePlayer.pickLesson')}</p>
                  </div>
                </div>
              )}
            </div>
            <CardContent className="p-6">
              {selected ? (
                <div className={cn('rounded-2xl border p-4', selectedIsBonus ? 'border-amber-500/40 bg-amber-500/[0.06] dark:border-amber-400/35' : 'border-border/70 bg-muted/20')}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-medium tracking-wide text-muted-foreground ltr:uppercase">{t('student.coursePlayer.currentLesson')}</p>
                        {selectedIsBonus && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-950 dark:bg-amber-400 dark:text-slate-950">
                            <Sparkles size={10} />
                            {t('common.bonusBadgeShort')}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-display text-xl font-semibold" dir="auto">{selected.lesson.title}</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground" dir="auto">{selected.lesson.description || t('student.coursePlayer.noDescription')}</p>
                    </div>
                    <Button
                      variant={selectedCompleted ? 'outline' : 'default'}
                      className="rounded-full"
                      disabled={markMutation.isPending}
                      onClick={() => markMutation.mutate({ lessonId: selected.lesson.id, isCompleted: !selectedCompleted })}
                    >
                      <CheckCircle2 size={16} />
                      {markMutation.isPending ? t('common.saving') : selectedCompleted ? t('student.coursePlayer.completed') : t('student.coursePlayer.markCompleted')}
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">{t('student.coursePlayer.pickLesson')}</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit border-border/70 bg-card/80">
          <CardHeader>
            <CardTitle>{t('student.coursePlayer.contentTitle')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('student.coursePlayer.contentSubtitle')}</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {sections.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center text-sm text-muted-foreground">{t('student.coursePlayer.noSections')}</div>
            ) : sections.map((section) => {
              const isOpen = openSections[section.id] ?? true
              const lessons = (section.lessons ?? []) as LessonResponse[]
              const doneInSection = lessons.filter((l) => local.completedLessonIds.includes(l.id) || (selectedLessonId === l.id && selectedCompleted)).length
              const isBonus = Boolean((section as any).isBonus ?? (section as any).IsBonus ?? (section as any).isBouns ?? (section as any).bonus)
              return (
                <div
                  key={section.id}
                  className={cn(
                    'overflow-hidden rounded-2xl border transition-shadow',
                    isBonus
                      ? 'border-2 border-amber-500/50 border-s-4 border-s-amber-500 bg-gradient-to-br from-amber-500/[0.11] via-amber-400/[0.04] to-transparent shadow-md shadow-amber-500/10 ring-1 ring-amber-500/20 dark:border-amber-400/45 dark:border-s-amber-400 dark:from-amber-400/[0.15] dark:via-amber-500/[0.05]'
                      : 'border-border/70 bg-background/40',
                  )}
                >
                  <button
                    type="button"
                    className={cn(
                      'flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition',
                      isBonus ? 'bg-amber-500/[0.07] hover:bg-amber-500/[0.12] dark:bg-amber-400/[0.07]' : 'hover:bg-muted/30',
                    )}
                    onClick={() => setOpenSections((p) => ({ ...p, [section.id]: !isOpen }))}
                  >
                    <div className="min-w-0">
                      {isBonus && (
                        <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-950 shadow-xs dark:bg-amber-400 dark:text-slate-950">
                          <Sparkles size={11} />
                          {t('common.bonusSection')}
                        </span>
                      )}
                      <p className={cn('truncate font-semibold', isBonus && 'text-amber-950 dark:text-amber-100')} dir="auto">{section.title}</p>
                      <p className={cn('mt-1 text-xs', isBonus ? 'font-medium text-amber-800/85 dark:text-amber-300/85' : 'text-muted-foreground')}>
                        {t('student.coursePlayer.lessonsCompleted', { done: doneInSection, total: lessons.length })}
                      </p>
                    </div>
                    <ChevronDown size={16} className={cn('shrink-0 transition-transform', isBonus ? 'text-amber-700 dark:text-amber-300' : 'text-muted-foreground', isOpen && 'rotate-180')} />
                  </button>
                  {isOpen && (
                    <div className={cn('border-t p-2', isBonus ? 'border-amber-500/25 bg-card/40 dark:border-amber-400/20' : 'border-border/60')}>
                      {lessons.length === 0 ? (
                        <p className="px-2 py-3 text-sm text-muted-foreground">{t('student.coursePlayer.noLessons')}</p>
                      ) : lessons.map((lesson) => {
                        const active = lesson.id === selectedLessonId
                        const completed = local.completedLessonIds.includes(lesson.id) || (active && selectedCompleted)
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setLesson(lesson.id)}
                            className={cn(
                              'flex w-full items-start gap-3 rounded-xl px-3 py-3 text-start transition',
                              active
                                ? isBonus
                                  ? 'bg-amber-500/15 ring-1 ring-amber-500/40 dark:bg-amber-400/15'
                                  : 'bg-primary/8 ring-1 ring-primary/20'
                                : isBonus
                                  ? 'hover:bg-amber-500/10'
                                  : 'hover:bg-muted/40',
                            )}
                          >
                            <span
                              className={cn(
                                'mt-0.5 shrink-0',
                                completed
                                  ? 'text-emerald-500'
                                  : active
                                    ? isBonus
                                      ? 'text-amber-600 dark:text-amber-300'
                                      : 'text-primary'
                                    : isBonus
                                      ? 'text-amber-700/70 dark:text-amber-300/70'
                                      : 'text-muted-foreground',
                              )}
                            >
                              {completed ? <CheckCircle2 size={16} /> : active ? <PlayCircle size={16} /> : <Circle size={16} />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={cn(
                                  'text-sm font-medium leading-snug',
                                  active && (isBonus ? 'text-amber-900 dark:text-amber-200' : 'text-primary'),
                                )}
                                dir="auto"
                              >
                                {lesson.title}
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">{formatDuration(lesson.durationInSeconds, language)}</p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
