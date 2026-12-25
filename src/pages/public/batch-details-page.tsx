import { Link, useLocation, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Calendar, CheckCircle2, Clock, CreditCard, GraduationCap, Heart, MapPin, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { batchService } from '@/services/batch.service'
import { paymentService } from '@/services/payment.service'
import { wishlistService } from '@/services/wishlist.service'
import { adminService } from '@/services/admin.service'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { formatDate, formatPrice, formatTime } from '@/lib/utils'
import { normalizeApiError } from '@/services/api-client'
import { labelBatchStatus, labelDay, labelPaymentMethod } from '@/lib/labels'
import type { PaymentMethod } from '@/types/domain'
import { ResolvedImage } from '@/components/shared/resolved-image'

export function BatchDetailsPage() {
  const { id } = useParams()
  const location = useLocation()
  const batchId = Number(id)
  const { isAuthenticated, hasRole, user } = useAuth()
  const { t, language } = useLanguage()
  const qc = useQueryClient()
  const paymentMethod: PaymentMethod = 'Card'

  const batchQuery = useQuery({
    queryKey: ['batch', batchId],
    queryFn: () => batchService.getBatch(batchId),
    enabled: Number.isFinite(batchId) && batchId > 0,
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

  const isEnrolled = !!studentDashboardQuery.data?.myBatches?.some((b) => b.id === batchId)
  const isWishlisted = !!wishlistQuery.data?.favCourses?.some((w) => w.courseId === batchId && w.courseType === 'Offline')

  const enrollMutation = useMutation({
    mutationFn: async () => {
      const order = await batchService.createOrder(batchId)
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
    mutationFn: () => wishlistService.add({ wishlistId: user!.id, favCourseId: batchId, courseType: 'Offline' }),
    onSuccess: () => { toast.success(t('batches.addedToWishlist')); qc.invalidateQueries({ queryKey: ['wishlist', user?.id] }) },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  if (!Number.isFinite(batchId) || batchId <= 0) return <div className="container-app py-16"><p className="text-muted-foreground">{t('batches.invalidId')}</p></div>
  if (batchQuery.isLoading) return <div className="container-app flex min-h-[40vh] items-center justify-center py-16"><Spinner className="h-7 w-7" /></div>
  if (batchQuery.isError || !batchQuery.data) {
    return (
      <div className="container-app py-16">
        <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} className="rtl:rotate-180" />{t('common.backToCourses')}
        </Link>
        <div className="mt-6 rounded-2xl border border-border bg-card p-8">
          <h1 className="font-display text-2xl font-bold">{t('batches.notFoundTitle')}</h1>
          <p className="mt-2 text-muted-foreground">{t('batches.notFoundDesc')}</p>
        </div>
      </div>
    )
  }

  const batch = batchQuery.data
  const isOwner = !!user?.id && !!batch.instructorId && user.id === batch.instructorId && hasRole('Instructor')
  return (
    <div className="container-app py-10">
      <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} className="rtl:rotate-180" />{t('common.backToCourses')}
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <div className="overflow-hidden rounded-3xl border border-border bg-muted">
            {batch.thumbnail ? <ResolvedImage src={batch.thumbnail} alt={batch.courseTitle} className="aspect-[16/8] w-full object-cover" /> : <div className="flex aspect-[16/8] items-center justify-center text-muted-foreground"><Users size={40} /></div>}
          </div>
          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={batch.batchStatus === 'Available' ? 'success' : batch.batchStatus === 'OnGoing' ? 'warning' : 'secondary'}>{labelBatchStatus(batch.batchStatus, language)}</Badge>
              <span className="text-sm text-muted-foreground">{t('common.round', { round: batch.round })}</span>
            </div>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight" dir="auto">{batch.courseTitle}</h1>
            <p className="mt-4 text-base leading-8 text-muted-foreground" dir="auto">{batch.description}</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Card><CardContent className="p-5"><div className="flex items-center gap-3 text-muted-foreground"><Calendar size={18} /><div><p className="text-sm font-medium text-foreground">{t('batches.dates')}</p><p className="text-sm">{formatDate(batch.startDate, language)} - {formatDate(batch.endDate, language)}</p></div></div></CardContent></Card>
            <Card><CardContent className="p-5"><div className="flex items-center gap-3 text-muted-foreground"><MapPin size={18} /><div><p className="text-sm font-medium text-foreground">{t('batches.location')}</p><p className="text-sm" dir="auto">{batch.locationName || t('common.tba')}</p>{batch.googleMapsURL && <a className="text-sm text-primary hover:underline" href={batch.googleMapsURL} target="_blank" rel="noreferrer">{t('common.openMap')}</a>}</div></div></CardContent></Card>
          </div>

          <div className="mt-10">
            <h2 className="font-display text-2xl font-bold">{t('batches.schedule')}</h2>
            <div className="mt-4 space-y-3">
              {(batch.batchSchedules ?? []).length === 0 ? (
                <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('batches.noSchedules')}</CardContent></Card>
              ) : batch.batchSchedules.map((s: any) => (
                <Card key={s.id}><CardContent className="flex items-center justify-between gap-4 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary"><Clock size={18} /></div>
                    <div>
                      <p className="font-medium">{labelDay(s.day, language)}</p>
                      <p className="text-sm text-muted-foreground">{formatTime(s.startTime, language)} - {formatTime(s.endTime, language)}</p>
                    </div>
                  </div>
                </CardContent></Card>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{t('batches.batchPrice')}</p>
              <p className="mt-1 font-display text-3xl font-bold">{formatPrice(batch.price, 'EGP', language)}</p>
              <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                <div className="flex justify-between"><span>{t('common.status')}</span><span className="font-medium text-foreground">{labelBatchStatus(batch.batchStatus, language)}</span></div>
                <div className="flex justify-between"><span>{t('batches.seats')}</span><span className="font-medium text-foreground">{batch.capacity}/{batch.maxCapacity}</span></div>
                <div className="flex justify-between"><span>{t('batches.location')}</span><span className="font-medium text-foreground" dir="auto">{batch.locationName || t('common.tba')}</span></div>
              </div>
              <div className="mt-6 border-t border-border pt-5">
                {isOwner ? (
                  <div className="rounded-xl bg-accent/60 px-4 py-3 text-sm">
                    <p className="font-medium text-foreground">{t('batches.ownerTitle')}</p>
                    <p className="mt-1 text-muted-foreground">{t('batches.ownerDesc')}</p>
                  </div>
                ) : isEnrolled ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-4 text-sm">
                      <div className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={18} /> {t('batches.enrolledTitle')}
                      </div>
                      <p className="mt-2 text-muted-foreground">{t('batches.enrolledDesc')}</p>
                    </div>
                    <Link to="/dashboard/student/courses"><Button className="w-full"><GraduationCap size={16} />{t('batches.goToMyCourses')}</Button></Link>
                  </div>
                ) : !isAuthenticated ? (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">{t('batches.loginToEnrollPrompt')}</p>
                    <Link to="/login" state={{ from: location }}><Button className="w-full">{t('batches.loginToEnrollBtn')}</Button></Link>
                  </div>
                ) : !hasRole('Student') ? (
                  <div className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{t('batches.studentsOnly')}</div>
                ) : batch.batchStatus !== 'Available' ? (
                  <div className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{t('batches.unavailable')}</div>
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
                      {enrollMutation.isPending ? t('batches.preparingPayment') : t('batches.enrollNow')}
                    </Button>
                    <Button className="w-full" variant="outline" onClick={() => wishlistMutation.mutate()} disabled={wishlistMutation.isPending || !user?.id || isWishlisted}>
                      <Heart size={16} className={isWishlisted ? 'fill-current text-rose-500' : ''} />
                      {isWishlisted ? t('batches.savedWishlist') : wishlistMutation.isPending ? t('batches.savingWishlist') : t('batches.saveWishlist')}
                    </Button>
                    <p className="text-xs leading-5 text-muted-foreground">{t('batches.redirectNote')}</p>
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
