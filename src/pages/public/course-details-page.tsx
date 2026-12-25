import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, BookOpen, CheckCircle2, Clock, CreditCard, GraduationCap, Heart, Pencil, PlayCircle, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { StarRating } from '@/components/ui/star-rating'
import { courseService } from '@/services/course.service'
import { paymentService } from '@/services/payment.service'
import { wishlistService } from '@/services/wishlist.service'
import { adminService } from '@/services/admin.service'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { formatDuration, formatPrice } from '@/lib/utils'
import { labelCourseStatus, labelPaymentMethod } from '@/lib/labels'
import { normalizeApiError } from '@/services/api-client'
import type { PaymentMethod } from '@/types/domain'
import { ResolvedImage } from '@/components/shared/resolved-image'

export function CourseDetailsPage() {
  const { id } = useParams()
  const location = useLocation()
  const courseId = Number(id)
  const { isAuthenticated, hasRole, user } = useAuth()
  const { t, language } = useLanguage()
  const qc = useQueryClient()
  const paymentMethod: PaymentMethod = 'Card'
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')

  const courseQuery = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => courseService.getCourse(courseId),
    enabled: Number.isFinite(courseId) && courseId > 0,
  })

  const reviewsQuery = useQuery({
    queryKey: ['course-reviews', courseId],
    queryFn: () => courseService.getReviews(courseId),
    enabled: Number.isFinite(courseId) && courseId > 0,
  })

  const studentDashboardQuery = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: adminService.getStudentDashboard,
    enabled: isAuthenticated && hasRole('Student'),
  })

  const wishlistQuery = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: () => wishlistService.get(user!.id),
    enabled: isAuthenticated && hasRole('Student') && !!user?.id,
  })

  const isEnrolled = !!studentDashboardQuery.data?.myCourses?.some((c) => c.id === courseId)
  const isWishlisted = !!wishlistQuery.data?.favCourses?.some((w) => w.courseId === courseId && w.courseType === 'Online')
  const reviews = reviewsQuery.data ?? []
  const averageRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length : 0
  const myReview = useMemo(() => {
    if (!user?.name) return undefined
    const name = user.name.trim().toLowerCase()
    return reviews.find((r) => r.studentUserName?.trim().toLowerCase() === name)
  }, [reviews, user?.name])

  useEffect(() => {
    if (myReview) {
      setReviewRating(myReview.rating)
      setReviewComment(myReview.comment ?? '')
    }
  }, [myReview?.id])

  const enrollMutation = useMutation({
    mutationFn: async () => {
      const order = await courseService.createOrder(courseId)
      const payment = await paymentService.initiate({ orderId: order.id, paymentMethod })
      return payment
    },
    onSuccess: (payment) => {
      toast.success(t('courses.orderCreatedRedirect'))
      window.location.href = payment.checkoutUrl
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const wishlistMutation = useMutation({
    mutationFn: () => wishlistService.add({ wishlistId: user!.id, favCourseId: courseId, courseType: 'Online' }),
    onSuccess: () => { toast.success(t('courses.addedToWishlist')); qc.invalidateQueries({ queryKey: ['wishlist', user?.id] }) },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const reviewMutation = useMutation({
    mutationFn: () => {
      if (myReview) return courseService.updateReview({ reviewId: myReview.id, rating: reviewRating, comment: reviewComment || undefined })
      return courseService.addReview({ onlineCourseId: courseId, rating: reviewRating, comment: reviewComment || undefined })
    },
    onSuccess: () => {
      toast.success(myReview ? t('courses.reviewUpdated') : t('courses.reviewSubmitted'))
      qc.invalidateQueries({ queryKey: ['course-reviews', courseId] })
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const deleteReviewMutation = useMutation({
    mutationFn: (reviewId: number) => courseService.deleteReview(reviewId),
    onSuccess: () => {
      toast.success(t('courses.reviewDeleted'))
      qc.invalidateQueries({ queryKey: ['course-reviews', courseId] })
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  if (!Number.isFinite(courseId) || courseId <= 0) {
    return <div className="container-app py-16"><p className="text-muted-foreground">{t('courses.invalidId')}</p></div>
  }

  if (courseQuery.isLoading) return <div className="container-app flex min-h-[40vh] items-center justify-center py-16"><Spinner className="h-7 w-7" /></div>
  if (courseQuery.isError || !courseQuery.data) {
    return (
      <div className="container-app py-16">
        <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} className="rtl:rotate-180" />{t('common.backToCourses')}
        </Link>
        <div className="mt-6 rounded-2xl border border-border bg-card p-8">
          <h1 className="font-display text-2xl font-bold">{t('courses.notFoundTitle')}</h1>
          <p className="mt-2 text-muted-foreground">{t('courses.notFoundDesc')}</p>
        </div>
      </div>
    )
  }

  const course = courseQuery.data
  const isOwner = !!user?.id && !!course.instructorId && user.id === course.instructorId && hasRole('Instructor')
  const lessonsCount = course.sections?.reduce((acc: number, s: any) => acc + (s.lessons?.length ?? 0), 0) ?? 0
  const totalSeconds = course.sections?.reduce((acc: number, s: any) => acc + (s.lessons?.reduce((a: number, l: any) => a + (l.durationInSeconds || 0), 0) ?? 0), 0) ?? 0

  return (
    <div className="container-app py-10">
      <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} className="rtl:rotate-180" />{t('common.backToCourses')}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <div className="overflow-hidden rounded-3xl border border-border bg-muted">
            {course.thumbnail ? <ResolvedImage src={course.thumbnail} alt={course.title} className="aspect-[16/8] w-full object-cover" /> : <div className="flex aspect-[16/8] items-center justify-center text-muted-foreground"><BookOpen size={40} /></div>}
          </div>
          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={course.onlineCourseStatus === 'Available' ? 'success' : 'secondary'}>
                {labelCourseStatus(course.onlineCourseStatus, language)}
              </Badge>
              <span className="text-sm text-muted-foreground">{course.sections?.length ?? 0} {t('common.sections')}</span>
              <span className="text-sm text-muted-foreground">{lessonsCount} {t('common.lessons')}</span>
              <span className="text-sm text-muted-foreground">{formatDuration(totalSeconds, language)}</span>
              {reviews.length > 0 && (
                <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1 text-sm">
                  <StarRating value={Math.round(averageRating)} size={14} />
                  <span className="font-medium text-foreground">{averageRating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({reviews.length})</span>
                </span>
              )}
            </div>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight" dir="auto">{course.title}</h1>
            <p className="mt-4 text-base leading-8 text-muted-foreground" dir="auto">{course.description}</p>
          </div>

          <div className="mt-10 space-y-4">
            <h2 className="font-display text-2xl font-bold">{t('courses.contentHeading')}</h2>
            {(course.sections ?? []).length === 0 ? (
              <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('courses.noSections')}</CardContent></Card>
            ) : (
              course.sections.map((section: any) => {
                const isBonus = Boolean((section as any).isBonus ?? (section as any).IsBonus ?? (section as any).isBouns ?? (section as any).bonus)
                return (
                  <Card
                    key={section.id}
                    className={
                      isBonus
                        ? 'overflow-hidden border-2 border-amber-500/50 border-s-4 border-s-amber-500 bg-gradient-to-br from-amber-500/[0.10] via-amber-400/[0.04] to-transparent shadow-md shadow-amber-500/10 ring-1 ring-amber-500/20 dark:border-amber-400/45 dark:border-s-amber-400 dark:from-amber-400/[0.14] dark:via-amber-500/[0.05]'
                        : undefined
                    }
                  >
                    <CardHeader className={isBonus ? 'border-b border-amber-500/20 bg-amber-500/[0.06] pb-3 dark:border-amber-400/20 dark:bg-amber-400/[0.06]' : 'pb-3'}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {isBonus && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-extrabold tracking-wide text-amber-950 shadow-sm dark:bg-amber-400 dark:text-slate-950">
                              <Sparkles size={12} />
                              {t('common.bonusSection')}
                            </span>
                          )}
                          <CardTitle className="text-lg" dir="auto">{section.title}</CardTitle>
                        </div>
                        {isBonus && (
                          <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                            {t('common.optionalBonusContent')}
                          </span>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className={isBonus ? 'space-y-2 pt-4' : 'space-y-2 pt-0'}>
                      {(section.lessons ?? []).length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('courses.noLessons')}</p>
                      ) : section.lessons.map((lesson: any) => (
                        <div
                          key={lesson.id}
                          className={
                            isBonus
                              ? 'flex items-center justify-between gap-4 rounded-xl border border-amber-500/25 bg-card/80 px-4 py-3 shadow-xs dark:border-amber-400/20'
                              : 'flex items-center justify-between gap-4 rounded-xl border border-border/70 px-4 py-3'
                          }
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={
                                isBonus
                                  ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'
                              }
                            >
                              <PlayCircle size={16} />
                            </div>
                            <div>
                              <p className="text-sm font-medium" dir="auto">{lesson.title}</p>
                              <p className="text-xs text-muted-foreground" dir="auto">{lesson.description || t('common.lesson')}</p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground"><Clock size={13} />{formatDuration(lesson.durationInSeconds, language)}</div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>

          <div className="mt-10">
            <h2 className="font-display text-2xl font-bold">{t('courses.reviewsHeading')}</h2>
            <div className="mt-4 space-y-3">
              {reviewsQuery.isLoading ? <Spinner /> : reviewsQuery.isError || (reviewsQuery.data ?? []).length === 0 ? (
                <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('courses.noReviews')}</CardContent></Card>
              ) : (reviewsQuery.data ?? []).map((r) => {
                const canDelete = hasRole('Admin') || (!!user?.name && r.studentUserName?.trim().toLowerCase() === user.name.trim().toLowerCase())
                return (
                  <Card key={r.id}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium" dir="auto">{r.studentUserName}</p>
                        <div className="flex items-center gap-3">
                          <StarRating value={r.rating} size={15} />
                          {canDelete && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 rounded-full px-2 text-destructive hover:text-destructive"
                              disabled={deleteReviewMutation.isPending}
                              onClick={() => {
                                if (window.confirm(t('courses.confirmDeleteReview'))) deleteReviewMutation.mutate(r.id)
                              }}
                            >
                              {t('common.delete')}
                            </Button>
                          )}
                        </div>
                      </div>
                      {r.comment && <p className="mt-2 text-sm leading-6 text-muted-foreground" dir="auto">{r.comment}</p>}
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {isAuthenticated && hasRole('Student') && !isOwner && (
              <Card className="mt-4">
                <CardHeader><CardTitle className="text-lg">{myReview ? t('courses.updateReview') : t('courses.leaveReview')}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {myReview && <p className="text-sm text-muted-foreground">{t('courses.alreadyReviewed')}</p>}
                  <div>
                    <p className="mb-2 text-sm font-medium">{t('courses.yourRating')}</p>
                    <StarRating value={reviewRating} onChange={setReviewRating} size={22} />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="review-comment">{t('courses.commentLabel')}</label>
                    <textarea
                      id="review-comment"
                      className="min-h-24 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder={t('courses.commentPlaceholder')}
                    />
                  </div>
                  <Button onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending || reviewRating < 1}>
                    {reviewMutation.isPending ? (myReview ? t('courses.updating') : t('courses.submitting')) : (myReview ? t('courses.updateReviewBtn') : t('courses.submitReview'))}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div>
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{t('courses.coursePrice')}</p>
              <p className="mt-1 font-display text-3xl font-bold">{formatPrice(course.onlineCoursePrice, 'EGP', language)}</p>
              <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                <div className="flex justify-between"><span>{t('common.status')}</span><span className="font-medium text-foreground">{labelCourseStatus(course.onlineCourseStatus, language)}</span></div>
                <div className="flex justify-between"><span>{t('courses.sectionsLabel')}</span><span className="font-medium text-foreground">{course.sections?.length ?? 0}</span></div>
                <div className="flex justify-between"><span>{t('courses.lessonsLabel')}</span><span className="font-medium text-foreground">{lessonsCount}</span></div>
              </div>

              <div className="mt-6 border-t border-border pt-5">
                {isOwner ? (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-accent/60 px-4 py-3 text-sm text-foreground">
                      <p className="font-medium">{t('courses.ownerTitle')}</p>
                      <p className="mt-1 text-muted-foreground">{t('courses.ownerDesc')}</p>
                    </div>
                    <Link to={`/dashboard/instructor/courses/${course.id}`}>
                      <Button className="w-full"><Pencil size={16} />{t('courses.manageContent')}</Button>
                    </Link>
                  </div>
                ) : isEnrolled ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-4 text-sm">
                      <div className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={18} /> {t('courses.enrolledTitle')}
                      </div>
                      <p className="mt-2 text-muted-foreground">{t('courses.enrolledDesc')}</p>
                    </div>
                    <Link to={`/dashboard/student/courses/${course.id}`}><Button className="w-full"><GraduationCap size={16} />{t('courses.continueLearning')}</Button></Link>
                  </div>
                ) : !isAuthenticated ? (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">{t('courses.loginToEnrollPrompt')}</p>
                    <Link to="/login" state={{ from: location }}><Button className="w-full">{t('courses.loginToEnrollBtn')}</Button></Link>
                  </div>
                ) : !hasRole('Student') ? (
                  <div className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{t('courses.studentsOnly')}</div>
                ) : course.onlineCourseStatus !== 'Available' ? (
                  <div className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{t('courses.unavailable')}</div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <p className="text-sm font-medium">{t('courses.paymentMethod')}</p>
                      <div
                        role="radio"
                        aria-checked="true"
                        className="flex items-center justify-between gap-3 rounded-xl border-2 border-primary bg-primary/5 px-3.5 py-3 text-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                            <CreditCard size={18} />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{labelPaymentMethod('Card', language)}</p>
                            <p className="text-xs text-muted-foreground">{t('courses.cardOnlyHint')}</p>
                          </div>
                        </div>
                        <CheckCircle2 size={18} className="shrink-0 text-primary" />
                      </div>
                    </div>
                    <Button className="w-full" onClick={() => enrollMutation.mutate()} disabled={enrollMutation.isPending}>
                      {enrollMutation.isPending ? t('courses.creatingOrder') : t('courses.enrollNow')}
                    </Button>
                    <Button className="w-full" variant="outline" onClick={() => wishlistMutation.mutate()} disabled={wishlistMutation.isPending || !user?.id || isWishlisted}>
                      <Heart size={16} className={isWishlisted ? 'fill-current text-rose-500' : ''} />
                      {isWishlisted ? t('courses.savedWishlist') : wishlistMutation.isPending ? t('courses.savingWishlist') : t('courses.saveWishlist')}
                    </Button>
                    <p className="text-xs leading-5 text-muted-foreground">{t('courses.securePaymentNote')}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
