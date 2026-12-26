import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Clock3, Layers3, MapPin, Plus, PlusCircle, Sparkles, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { categoryService } from '@/services/category.service'
import { profileService } from '@/services/profile.service'
import { batchService } from '@/services/batch.service'
import { normalizeApiError } from '@/services/api-client'
import { useLanguage } from '@/app/language-provider'
import { formatDate, formatPrice } from '@/lib/utils'
import { labelBatchStatus, labelDay } from '@/lib/labels'
import type { BatchResponse, DaysOfWeek } from '@/types/domain'
import { ResolvedImage } from '@/components/shared/resolved-image'

const days: DaysOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function AdminBatchesPage({ mode }: { mode: 'list' | 'create' }) {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { t, tRaw, language } = useLanguage()
  const tips = tRaw<Array<{ title: string; text: string }>>('admin.batches.tips')
  const categories = useQuery({ queryKey: ['categories'], queryFn: categoryService.getCategories })
  const instructors = useQuery({ queryKey: ['all-instructors'], queryFn: profileService.getInstructors })
  const batchesQuery = useQuery({
    queryKey: ['admin-batches-list'],
    queryFn: async () => {
      try { return await batchService.getBatches({ pageIndex: 1, pageSize: 50 }) }
      catch (e) { if (isAxiosError(e) && e.response?.status === 404) return { pageIndex: 1, pageSize: 50, count: 0, data: [] as BatchResponse[] }; throw e }
    },
    enabled: mode === 'list',
  })

  const [form, setForm] = useState({
    courseTitle: '',
    description: '',
    round: '1',
    startDate: '',
    endDate: '',
    locationName: '',
    googleMapsURL: '',
    price: '',
    batchStatus: 'Available',
    maxCapacity: '20',
    courseCategoryId: '',
    instructorId: '',
  })
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [createdBatchId, setCreatedBatchId] = useState<number | null>(null)

  const createBatch = useMutation({
    mutationFn: async () => {
      if (!thumbnail) throw new Error(t('admin.batches.thumbnailRequired'))
      const price = Number(form.price)
      if (!Number.isFinite(price) || price < 50) throw new Error(t('admin.batches.priceMin'))
      const maxCapacity = Number(form.maxCapacity)
      if (!Number.isInteger(maxCapacity) || maxCapacity < 5) throw new Error(t('admin.batches.maxCapacityMin'))
      return batchService.createBatch({
        CourseTitle: form.courseTitle,
        Description: form.description,
        Round: Number(form.round),
        StartDate: form.startDate,
        EndDate: form.endDate,
        'LocationSnapShot.LocationName': form.locationName,
        'LocationSnapShot.GoogleMapsURL': form.googleMapsURL || undefined,
        Price: price,
        BatchStatus: form.batchStatus,
        MaxCapacity: maxCapacity,
        CourseCategoryId: Number(form.courseCategoryId),
        InstructorId: form.instructorId,
      }, thumbnail)
    },
    onSuccess: (res: any) => {
      toast.success(t('admin.batches.createdTitle'))
      qc.invalidateQueries({ queryKey: ['admin-batches-list'] })
      qc.invalidateQueries({ queryKey: ['admin-all-batches'] })
      const newId = Number(res?.id)
      if (Number.isFinite(newId) && newId > 0) setCreatedBatchId(newId)
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }))

  const batches = batchesQuery.data?.data ?? []

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 backdrop-blur-sm md:p-8">
        <div className="hero-mesh pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative">
          <p className="section-kicker">{t('admin.batches.kicker')}</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {mode === 'create' ? (
              <>{t('admin.batches.createTitleStart')} <span className="text-gradient">{t('admin.batches.createTitleHighlight')}</span></>
            ) : (
              <>{t('admin.batches.manageTitleStart')} <span className="text-gradient">{t('admin.batches.manageTitleHighlight')}</span></>
            )}
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {mode === 'create' ? t('admin.batches.createSubtitle') : t('admin.batches.manageSubtitle')}
          </p>
        </div>
      </div>

      {mode === 'create' ? (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <Card className="overflow-hidden border-border/70 bg-card/80">
              <CardHeader className="border-b border-border/60 bg-gradient-to-r from-primary/6 via-transparent to-teal-400/6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20"><PlusCircle size={20} /></div>
                  <div>
                    <CardTitle>{t('admin.batches.cardTitle')}</CardTitle>
                    <CardDescription>{t('admin.batches.cardDesc')}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {(categories.isLoading || instructors.isLoading) ? <Spinner /> : (
                  <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); createBatch.mutate() }}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2"><Label>{t('admin.batches.courseTitle')}</Label><Input className="h-11 rounded-xl" value={form.courseTitle} onChange={set('courseTitle')} required /></div>
                      <div className="space-y-2"><Label>{t('admin.batches.round')}</Label><Input className="h-11 rounded-xl" type="number" min="1" value={form.round} onChange={set('round')} required /></div>
                    </div>
                    <div className="space-y-2"><Label>{t('common.description')}</Label><textarea className="min-h-28 w-full rounded-xl border border-input bg-card px-3.5 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/20" value={form.description} onChange={set('description')} required /></div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FieldCard label={t('admin.batches.startDate')} icon={Calendar}><Input className="h-11 rounded-xl" type="date" dir="ltr" value={form.startDate} onChange={set('startDate')} required /></FieldCard>
                      <FieldCard label={t('admin.batches.endDate')} icon={Calendar}><Input className="h-11 rounded-xl" type="date" dir="ltr" value={form.endDate} onChange={set('endDate')} required /></FieldCard>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2"><Label>{t('admin.batches.locationName')}</Label><Input className="h-11 rounded-xl" value={form.locationName} onChange={set('locationName')} required /></div>
                      <div className="space-y-2"><Label>{t('admin.batches.mapsUrl')}</Label><Input className="h-11 rounded-xl" dir="ltr" value={form.googleMapsURL} onChange={set('googleMapsURL')} /></div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2"><Label>{t('admin.batches.priceEgp')}</Label><Input className="h-11 rounded-xl" type="number" min="50" step="0.01" value={form.price} onChange={set('price')} required /></div>
                      <div className="space-y-2"><Label>{t('admin.batches.maxCapacity')}</Label><Input className="h-11 rounded-xl" type="number" min="5" step="1" value={form.maxCapacity} onChange={set('maxCapacity')} required /></div>
                      <div className="space-y-2">
                        <Label>{t('common.status')}</Label>
                        <select className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm" value={form.batchStatus} onChange={set('batchStatus')}>
                          <option value="Available">{labelBatchStatus('Available', language)}</option>
                          <option value="OnGoing">{labelBatchStatus('OnGoing', language)}</option>
                          <option value="NotAvailable">{labelBatchStatus('NotAvailable', language)}</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>{t('common.category')}</Label>
                        <select className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm" value={form.courseCategoryId} onChange={set('courseCategoryId')} required>
                          <option value="">{t('admin.batches.selectCategory')}</option>
                          {(categories.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>{t('common.instructor')}</Label>
                        <select className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm" value={form.instructorId} onChange={set('instructorId')} required>
                          <option value="">{t('admin.batches.selectInstructor')}</option>
                          {((instructors.data as any[]) ?? []).map((i: any) => <option key={i.id} value={i.id}>{i.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{t('admin.batches.thumbnail')}</Label>
                      <input type="file" accept="image/*" className="block w-full text-sm text-muted-foreground file:me-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium" onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Button type="submit" size="lg" className="rounded-full px-7" disabled={createBatch.isPending}>{createBatch.isPending ? t('admin.batches.creatingBtn') : t('admin.batches.createBtn')}</Button>
                      <p className="text-xs text-muted-foreground">{t('admin.batches.reviewNote')}</p>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06 }} className="space-y-6">
            {createdBatchId && (
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-6">
                  <p className="font-display text-xl font-semibold">{t('admin.batches.createdTitle')}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{t('admin.batches.createdDesc')}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button className="rounded-full" onClick={() => navigate(`/dashboard/admin/batches/${createdBatchId}`)}>{t('admin.batches.openBatchPage')}</Button>
                    <Button variant="outline" className="rounded-full" onClick={() => navigate('/dashboard/admin/batches')}>{t('admin.batches.backToBatches')}</Button>
                  </div>
                </CardContent>
              </Card>
            )}
            <Card className="border-border/70 bg-card/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles size={18} className="text-primary" />{t('admin.batches.tipsTitle')}</CardTitle>
                <CardDescription>{t('admin.batches.tipsDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {tips.map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className="rounded-2xl border border-border/70 bg-background/50 p-4">
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight">{t('admin.batches.listTitle')}</h2>
              <p className="text-sm text-muted-foreground">{t('admin.batches.listSub', { count: batches.length })}</p>
            </div>
          </div>
          {batchesQuery.isLoading ? <div className="flex min-h-[220px] items-center justify-center rounded-[2rem] border border-border/70 bg-card/50"><Spinner className="h-7 w-7" /></div> : batchesQuery.isError ? (
            <Card><CardContent className="p-8 text-sm text-muted-foreground">{t('admin.batches.loadError')}</CardContent></Card>
          ) : batches.length === 0 ? (
            <Card><CardContent className="p-10 text-center text-sm text-muted-foreground"><p className="font-medium text-foreground">{t('admin.batches.emptyTitle')}</p><p className="mt-2">{t('admin.batches.emptyDesc')}</p></CardContent></Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {batches.map((batch, i) => (
                <motion.div key={batch.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.35), duration: 0.35 }}>
                  <Link to={`/dashboard/admin/batches/${batch.id}`} className="group block overflow-hidden rounded-[1.5rem] border border-border/70 bg-card/80 text-start transition hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg">
                    <div className="relative aspect-[16/8] overflow-hidden bg-muted">
                      {batch.thumbnail ? <ResolvedImage src={batch.thumbnail} alt={batch.courseTitle} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><Layers3 size={28} /></div>}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <div className="absolute start-4 top-4 flex gap-2">
                        <Badge variant={batch.batchStatus === 'Available' ? 'success' : batch.batchStatus === 'OnGoing' ? 'warning' : 'secondary'} className="backdrop-blur">{labelBatchStatus(batch.batchStatus, language)}</Badge>
                      </div>
                    </div>
                    <div className="p-5">
                      <p className="font-display text-lg font-semibold leading-tight" dir="auto">{batch.courseTitle}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{t('common.round', { round: batch.round })}</p>
                      <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2"><Calendar size={14} className="text-primary" /><span>{formatDate(batch.startDate, language)}</span></div>
                        <div className="flex items-center gap-2"><MapPin size={14} className="text-primary" /><span className="truncate" dir="auto">{batch.locationName || t('common.tba')}</span></div>
                        <div className="flex items-center gap-2"><Clock3 size={14} className="text-primary" /><span>{t('common.seatsCount', { capacity: batch.capacity, max: batch.maxCapacity })} • {formatPrice(batch.price, 'EGP', language)}</span></div>
                      </div>
                      <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                        {t('admin.batches.manageSchedules')} <ArrowRightMini />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function AdminBatchManagePage() {
  const { id } = useParams()
  const { t, language } = useLanguage()
  const batchId = Number(id)
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [schedule, setSchedule] = useState({ day: 'Monday' as DaysOfWeek, startTime: '09:00', endTime: '11:00' })

  const batchQuery = useQuery({
    queryKey: ['admin-batch', batchId],
    queryFn: () => batchService.getBatch(batchId),
    enabled: Number.isFinite(batchId) && batchId > 0,
  })

  const createSchedule = useMutation({
    mutationFn: () => batchService.createSchedule({ day: schedule.day, startTime: schedule.startTime, endTime: schedule.endTime, batchId }),
    onSuccess: () => {
      toast.success(t('admin.batches.scheduleAdded'))
      setOpen(false)
      qc.invalidateQueries({ queryKey: ['admin-batch', batchId] })
      qc.invalidateQueries({ queryKey: ['admin-batches-list'] })
      qc.invalidateQueries({ queryKey: ['admin-all-batches'] })
    },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  if (!Number.isFinite(batchId) || batchId <= 0) return <div className="p-6 text-muted-foreground">{t('admin.batches.invalidId')}</div>
  if (batchQuery.isLoading) return <div className="flex min-h-[220px] items-center justify-center"><Spinner className="h-7 w-7" /></div>
  if (batchQuery.isError || !batchQuery.data) {
    return (
      <div className="space-y-4">
        <Link to="/dashboard/admin/batches" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} className="rtl:rotate-180" />{t('admin.batches.backToBatches')}
        </Link>
        <Card><CardContent className="p-8 text-sm text-muted-foreground">{t('admin.batches.manageLoadError')}</CardContent></Card>
      </div>
    )
  }

  const batch = batchQuery.data
  const schedules = batch.batchSchedules ?? []

  return (
    <div className="space-y-6">
      <Link to="/dashboard/admin/batches" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} className="rtl:rotate-180" />{t('admin.batches.backToBatches')}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-hidden border-border/70 bg-card/80">
          <div className="relative aspect-[16/7] bg-muted">
            {batch.thumbnail ? <ResolvedImage src={batch.thumbnail} alt={batch.courseTitle} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><Layers3 size={36} /></div>}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
            <div className="absolute start-5 top-5"><Badge variant={batch.batchStatus === 'Available' ? 'success' : batch.batchStatus === 'OnGoing' ? 'warning' : 'secondary'}>{labelBatchStatus(batch.batchStatus, language)}</Badge></div>
            <div className="absolute bottom-5 start-5 text-white">
              <p className="text-sm text-white/80">{t('common.round', { round: batch.round })}</p>
              <h1 className="font-display text-3xl font-bold" dir="auto">{batch.courseTitle}</h1>
            </div>
          </div>
          <CardContent className="space-y-4 p-6">
            <p className="text-sm leading-7 text-muted-foreground" dir="auto">{batch.description}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label={t('admin.batches.startDate')} value={formatDate(batch.startDate, language)} />
              <Info label={t('admin.batches.endDate')} value={formatDate(batch.endDate, language)} />
              <Info label={t('batches.location')} value={batch.locationName || t('common.tba')} />
              <Info label={t('common.price')} value={formatPrice(batch.price, 'EGP', language)} />
              <Info label={t('common.capacity')} value={`${batch.capacity}/${batch.maxCapacity}`} />
              <Info label={t('common.category')} value={String(batch.courseCategoryId)} />
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit border-border/70 bg-card/80">
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>{t('admin.batches.schedulesTitle')}</CardTitle>
              <CardDescription>{t('admin.batches.schedulesDesc')}</CardDescription>
            </div>
            <Button className="rounded-full" onClick={() => setOpen(true)}><Plus size={16} />{t('admin.batches.addSchedule')}</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {schedules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center text-sm text-muted-foreground">
                <Calendar className="mx-auto mb-3 text-primary" size={22} />
                {t('admin.batches.noSchedules')}
              </div>
            ) : schedules.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/40 px-4 py-3">
                <div>
                  <p className="font-medium">{labelDay(s.day, language)}</p>
                  <p className="text-sm text-muted-foreground" dir="ltr">{s.startTime} - {s.endTime}</p>
                </div>
                <Badge variant="secondary">{t('admin.batches.scheduleBadge')}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg rounded-[1.75rem] border border-border/70 bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{t('admin.batches.modalTitle')}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t('admin.batches.modalDesc', { title: batch.courseTitle, round: batch.round })}</p>
              </div>
              <button type="button" className="rounded-lg p-2 text-muted-foreground hover:bg-muted" onClick={() => setOpen(false)} aria-label={t('common.close')}><X size={18} /></button>
            </div>
            <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); createSchedule.mutate() }}>
              <div className="space-y-2">
                <Label>{t('admin.batches.day')}</Label>
                <select className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm" value={schedule.day} onChange={(e) => setSchedule((s) => ({ ...s, day: e.target.value as DaysOfWeek }))}>
                  {days.map((d) => <option key={d} value={d}>{labelDay(d, language)}</option>)}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label>{t('admin.batches.startTime')}</Label><Input className="h-11 rounded-xl" type="time" dir="ltr" value={schedule.startTime} onChange={(e) => setSchedule((s) => ({ ...s, startTime: e.target.value }))} required /></div>
                <div className="space-y-2"><Label>{t('admin.batches.endTime')}</Label><Input className="h-11 rounded-xl" type="time" dir="ltr" value={schedule.endTime} onChange={(e) => setSchedule((s) => ({ ...s, endTime: e.target.value }))} required /></div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="rounded-full" onClick={() => setOpen(false)}>{t('common.cancel')}</Button>
                <Button type="submit" className="rounded-full" disabled={createSchedule.isPending}>{createSchedule.isPending ? t('admin.batches.adding') : t('admin.batches.addSchedule')}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function FieldCard({ label, icon: Icon, children }: { label: string; icon: typeof Calendar; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-2xl border border-border/60 bg-muted/15 p-3">
      <Label className="flex items-center gap-2 text-muted-foreground"><Icon size={14} className="text-primary" />{label}</Label>
      {children}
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

function ArrowRightMini() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rtl:rotate-180"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
}
