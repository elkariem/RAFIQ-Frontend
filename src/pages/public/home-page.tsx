import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, PlayCircle, Users, GraduationCap, ShieldCheck, ChevronLeft, ChevronRight, Layers3, Zap, Globe, Star, BadgeCheck, Rocket, MapPin, Calendar, Clock } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn, formatDate, formatPrice } from '@/lib/utils'
import { ResolvedImage } from '@/components/shared/resolved-image'
import { labelBatchStatus, labelCourseStatus } from '@/lib/labels'
import { useLanguage } from '@/app/language-provider'
import { categoryService } from '@/services/category.service'
import { courseService } from '@/services/course.service'
import { batchService } from '@/services/batch.service'
import { adminService } from '@/services/admin.service'
import type { BatchResponse, OnlineCourseResponse } from '@/types/domain'
import { useAuth } from '@/features/auth/auth-context'
import studentsImg from '@/assets/images/students.jpeg'
import instructorImg from '@/assets/images/instrurctor.jpeg'

const statIcons = [BookOpen, PlayCircle, Rocket]
const statColors = [
  'from-primary/20 to-teal-400/10 text-primary',
  'from-teal-500/20 to-emerald-500/10 text-teal-500',
  'from-amber-500/20 to-orange-500/10 text-amber-500',
]
const featureIcons = [GraduationCap, Users, ShieldCheck, Zap]
const ctaIcons = [Globe, Users, Zap, Rocket]

const catStyles = [
  { from: 'from-primary/25', to: 'to-teal-400/10', icon: 'text-primary', ring: 'ring-primary/20', glow: 'group-hover:shadow-primary/20' },
  { from: 'from-teal-500/25', to: 'to-cyan-400/10', icon: 'text-teal-600 dark:text-teal-300', ring: 'ring-teal-500/20', glow: 'group-hover:shadow-teal-500/20' },
  { from: 'from-amber-400/25', to: 'to-orange-400/10', icon: 'text-amber-600 dark:text-amber-300', ring: 'ring-amber-500/20', glow: 'group-hover:shadow-amber-500/20' },
  { from: 'from-rose-500/25', to: 'to-pink-400/10', icon: 'text-rose-600 dark:text-rose-300', ring: 'ring-rose-500/20', glow: 'group-hover:shadow-rose-500/20' },
  { from: 'from-emerald-500/25', to: 'to-lime-400/10', icon: 'text-emerald-600 dark:text-emerald-300', ring: 'ring-emerald-500/20', glow: 'group-hover:shadow-emerald-500/20' },
]

export function HomePage() {
  const reduce = useReducedMotion()
  const { t, tRaw } = useLanguage()
  const { isAuthenticated, isReady, hasRole } = useAuth()
  const showInstructorCta = isReady && (!isAuthenticated || (hasRole('Student') && !hasRole('Instructor') && !hasRole('Admin')))
  const fade = (delay = 0) => reduce ? {} : { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] as const } }
  const reveal = (delay = 0) => reduce ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.65, delay } }

  const stats = tRaw<Array<{ label: string; value: string }>>('home.stats')
  const features = tRaw<Array<{ title: string; text: string }>>('home.features')
  const marqueeItems = tRaw<string[]>('home.marquee')
  const ctaCards = tRaw<Array<{ value: string; label: string }>>('home.ctaCards')

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: categoryService.getCategories })

  const featuredCourses = useQuery({
    queryKey: ['featured-courses'],
    queryFn: async () => {
      try { return await courseService.getCourses({ pageIndex: 1, pageSize: 3 }) }
      catch (e) { if (isAxiosError(e) && e.response?.status === 404) return { pageIndex: 1, pageSize: 3, count: 0, data: [] as OnlineCourseResponse[] }; throw e }
    },
  })

  const featuredBatches = useQuery({
    queryKey: ['featured-batches'],
    queryFn: async () => {
      try { return await batchService.getBatches({ pageIndex: 1, pageSize: 2 }) }
      catch (e) { if (isAxiosError(e) && e.response?.status === 404) return { pageIndex: 1, pageSize: 2, count: 0, data: [] as BatchResponse[] }; throw e }
    },
  })

  const studentDashboard = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: adminService.getStudentDashboard,
    enabled: isAuthenticated && hasRole('Student'),
  })
  const enrolledCourseIds = new Set((studentDashboard.data?.myCourses ?? []).map((c) => c.id))
  const enrolledBatchIds = new Set((studentDashboard.data?.myBatches ?? []).map((b) => b.id))

  return (
    <div className="overflow-x-clip">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="hero-mesh noise-overlay pointer-events-none absolute inset-0 -z-10" />
        <div className="grid-lines pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_75%_at_50%_35%,black,transparent)]" />
        <div className="pointer-events-none absolute start-[10%] top-24 -z-10 h-72 w-72 rounded-full bg-primary/25 blur-[100px] animate-pulse-glow" />
        <div className="pointer-events-none absolute end-[10%] top-40 -z-10 h-64 w-64 rounded-full bg-teal-400/20 blur-[90px] animate-pulse-glow" style={{ animationDelay: '2s' }} />

        <div className="container-app grid min-h-[calc(100svh-4.25rem)] items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="relative">
            <motion.div {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/70 px-4 py-2 text-sm font-semibold text-primary shadow-sm backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" />
              </span>
              {t('home.heroBadge')}
            </motion.div>

            <motion.h1 {...fade(0.08)} className="mt-7 font-display text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl xl:text-7xl">
              {t('home.heroTitleLine1')}
              <span className="mt-2 block text-gradient">{t('home.heroTitleLine2')}</span>
            </motion.h1>

            <motion.p {...fade(0.16)} className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
              {t('home.heroSubtitle')}
            </motion.p>

            <motion.div {...fade(0.24)} className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/courses">
                <Button size="lg" className="group rounded-full px-8">
                  {t('home.exploreCourses')} <ArrowRight size={16} className="transition-transform duration-300 ltr:group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </Button>
              </Link>
              {isAuthenticated ? (
                <Link to={hasRole('Admin') ? '/dashboard/admin' : hasRole('Instructor') ? '/dashboard/instructor' : '/dashboard/student'}>
                  <Button size="lg" variant="outline" className="rounded-full bg-card/40 px-8">
                    {t('nav.dashboard')}
                  </Button>
                </Link>
              ) : (
                <Link to="/register">
                  <Button size="lg" variant="outline" className="rounded-full bg-card/40 px-8">
                    {t('home.startFree')}
                  </Button>
                </Link>
              )}
            </motion.div>

            <motion.div {...fade(0.32)} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              {[
                { icon: BadgeCheck, text: t('home.trust1') },
                { icon: Globe, text: t('home.trust2') },
                { icon: Star, text: t('home.trust3') },
              ].map((item) => (
                <span key={item.text} className="flex items-center gap-2">
                  <item.icon size={15} className="text-primary" />
                  {item.text}
                </span>
              ))}
            </motion.div>

            <motion.div {...fade(0.4)} className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-3 rtl:space-x-reverse" dir="ltr">
                {['A', 'M', 'S', 'R'].map((l, i) => (
                  <div key={i} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-primary to-teal-500 text-xs font-bold text-white shadow-md">
                    {l}
                  </div>
                ))}
              </div>
              <div className="text-sm">
                <p className="font-semibold text-foreground">{t('home.communityTitle')}</p>
                <p className="text-muted-foreground">{t('home.communitySubtitle')}</p>
              </div>
            </motion.div>
          </div>

          <motion.div {...fade(0.18)} className="relative flex items-center justify-center py-6">
            <div className="pointer-events-none absolute -inset-8 rounded-full bg-gradient-to-br from-primary/20 via-transparent to-teal-400/20 blur-3xl" />
            <RafiqOrbit image={studentsImg} reduce={!!reduce} />
          </motion.div>
        </div>

        {/* Marquee */}
        <div className="border-t border-border/60 bg-card/40 py-4 backdrop-blur-sm">
          <div className="relative overflow-hidden">
            <div className="animate-marquee flex w-max gap-8 whitespace-nowrap">
              {[...marqueeItems, ...marqueeItems].map((item, i) => (
                <span key={`${item}-${i}`} className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container-app py-16 md:py-24">
        <div className="grid gap-5 md:grid-cols-3">
          {stats.map((s, i) => {
            const Icon = statIcons[i % statIcons.length]
            const color = statColors[i % statColors.length]
            return (
              <motion.div key={i} {...reveal(0.07 * i)}>
                <Card className="group relative h-full overflow-hidden transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
                  <div className={cn('absolute inset-0 bg-gradient-to-br opacity-0 transition duration-500 group-hover:opacity-100', color.split(' ').slice(0, 2).join(' '))} />
                  <CardContent className="relative flex items-start gap-4 p-7">
                    <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br transition duration-500 group-hover:scale-110 group-hover:-rotate-6', color)}>
                      <Icon size={22} />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold">{s.label}</p>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.value}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* FEATURED COURSES & BATCHES */}
      <section className="container-app pb-10 md:pb-16">
        <motion.div {...reveal(0)} className="mb-10 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="section-kicker">{t('home.featuredKicker')}</p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              {t('home.featuredTitleStart')} <span className="text-gradient">{t('home.featuredTitleHighlight')}</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">{t('home.featuredSubtitle')}</p>
          </div>
          <Link to="/courses" className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary/30 hover:text-primary">
            {t('common.browseAll')} <ArrowRight size={15} className="transition-transform ltr:group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </motion.div>

        {(featuredCourses.isLoading || featuredBatches.isLoading) ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => <div key={n} className="h-[340px] animate-pulse rounded-[1.75rem] border border-border/60 bg-muted/50" />)}
          </div>
        ) : (featuredCourses.isError && featuredBatches.isError) ? (
          <div className="rounded-[2rem] border border-border/70 bg-card/60 p-10 text-center text-muted-foreground">{t('home.featuredUnavailable')}</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {(featuredCourses.data?.data ?? []).slice(0, 3).map((course, i) => (
              <motion.div key={`c-${course.id}`} {...reveal(0.06 * i)}>
                <FeaturedCourseCard course={course} enrolled={enrolledCourseIds.has(course.id)} />
              </motion.div>
            ))}
            {(featuredBatches.data?.data ?? []).slice(0, 2).map((batch, i) => (
              <motion.div key={`b-${batch.id}`} {...reveal(0.06 * (i + 3))}>
                <FeaturedBatchCard batch={batch} enrolled={enrolledBatchIds.has(batch.id)} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* CATEGORIES */}
      <section className="container-app pb-10">
        <motion.div {...reveal(0)} className="mb-10 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="section-kicker">{t('home.categoriesKicker')}</p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              {t('home.categoriesTitleStart')} <span className="text-gradient">{t('home.categoriesTitleHighlight')}</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">{t('home.categoriesSubtitle')}</p>
          </div>
          <Link to="/courses" className="group inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary/30 hover:text-primary">
            {t('home.viewAllCourses')} <ArrowRight size={15} className="transition-transform ltr:group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </motion.div>
        <CategoryCarousel categories={categories.map((c) => ({ id: c.id, name: c.name }))} reduce={!!reduce} />
      </section>

      {/* FEATURES */}
      <section className="relative py-10">
        <div className="container-app">
          <motion.div {...reveal(0)} className="mx-auto mb-12 max-w-3xl text-center">
            <p className="section-kicker justify-center">{t('home.whyKicker')}</p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              {t('home.whyTitleStart')} <span className="text-gradient">{t('home.whyTitleHighlight')}</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">{t('home.whySubtitle')}</p>
          </motion.div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {features.map((f, i) => {
              const Icon = featureIcons[i % featureIcons.length]
              return (
                <motion.div key={i} {...reveal(0.08 * i)}>
                  <Card className="group h-full border-border/70 bg-gradient-to-b from-card to-muted/20 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
                    <CardContent className="p-7">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-teal-400/10 text-primary ring-1 ring-primary/10 transition duration-500 group-hover:scale-110 group-hover:from-primary group-hover:to-teal-400 group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/25">
                        <Icon size={24} />
                      </div>
                      <h3 className="mt-5 font-display text-xl font-semibold">{f.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">{f.text}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* BECOME AN INSTRUCTOR (guests and students only) */}
      {showInstructorCta && (
        <section className="container-app py-10 md:py-16">
          <motion.div {...reveal(0)} className="overflow-hidden rounded-[2.5rem] border border-border/70 bg-card">
            <div className="grid items-center gap-0 lg:grid-cols-2">
              <div className="relative h-full min-h-[340px] overflow-hidden">
                <motion.img
                  src={instructorImg}
                  alt={t('home.instructorImageAlt')}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                  animate={reduce ? undefined : { scale: [1, 1.05, 1] }}
                  transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-black/20" />
                <div className="absolute bottom-5 start-5 rounded-2xl border border-white/20 bg-black/35 px-4 py-3 text-white backdrop-blur-md">
                  <p className="text-sm font-semibold">{t('home.instructorBadgeTitle')}</p>
                  <p className="text-xs text-white/80">{t('home.instructorBadgeSubtitle')}</p>
                </div>
              </div>
              <div className="relative p-8 md:p-12">
                <div className="hero-mesh pointer-events-none absolute inset-0 opacity-50" />
                <div className="pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
                <div className="relative">
                  <p className="section-kicker">{t('home.instructorKicker')}</p>
                  <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                    {t('home.instructorTitleStart')} <span className="text-gradient">{t('home.instructorTitleHighlight')}</span>
                  </h2>
                  <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">{t('home.instructorSubtitle')}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      to={isAuthenticated ? '/dashboard/student/apply' : '/login'}
                      state={isAuthenticated ? undefined : { from: { pathname: '/dashboard/student/apply' } }}
                    >
                      <Button size="lg" className="group rounded-full px-8">
                        {t('home.applyNow')} <ArrowRight size={16} className="transition-transform ltr:group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                      </Button>
                    </Link>
                    <Link to="/community">
                      <Button size="lg" variant="outline" className="rounded-full bg-card/50 px-8">{t('home.meetPlatform')}</Button>
                    </Link>
                  </div>
                  <p className="mt-5 text-sm text-muted-foreground">{t('home.instructorNote')}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* BIG CTA */}
      <section className="container-app py-16 md:py-24">
        <motion.div {...reveal(0)} className="relative overflow-hidden rounded-[2.5rem] border border-border/70 bg-card p-8 md:p-14">
          <div className="hero-mesh pointer-events-none absolute inset-0 opacity-70" />
          <div className="pointer-events-none absolute -end-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 start-10 h-56 w-56 rounded-full bg-teal-400/15 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="section-kicker">{t('home.ctaKicker')}</p>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                {t('home.ctaTitleStart')} <span className="text-gradient">{t('home.ctaTitleHighlight')}</span>
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{t('home.ctaSubtitle')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/courses">
                  <Button size="lg" className="rounded-full px-8">
                    {t('home.browseCatalog')} <ArrowRight size={16} className="rtl:rotate-180" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="lg" variant="outline" className="rounded-full bg-card/50 px-8">{t('home.createAccount')}</Button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {ctaCards.map((item, i) => {
                const Icon = ctaIcons[i % ctaIcons.length]
                return (
                  <motion.div
                    key={i}
                    initial={reduce ? undefined : { opacity: 0, y: 16 }}
                    whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * i, duration: 0.5 }}
                    className="rounded-2xl border border-border/70 bg-background/60 p-5 backdrop-blur-sm"
                  >
                    <Icon size={20} className="text-primary" />
                    <p className="mt-3 font-display text-lg font-bold">{item.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}

function FeaturedCourseCard({ course, enrolled }: { course: OnlineCourseResponse; enrolled?: boolean }) {
  const { t, language } = useLanguage()
  return (
    <Card className="group h-full overflow-hidden border-border/70 bg-card/80 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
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
          {enrolled ? (
            <Badge className="bg-emerald-500/90 text-white backdrop-blur">{t('common.enrolled')}</Badge>
          ) : (
            <Badge variant="secondary" className="bg-background/80 text-foreground backdrop-blur">{t('common.online')}</Badge>
          )}
        </div>
      </div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">{course.sections?.length ?? 0} {t('common.sections')}</span>
          <span className="font-display text-xl font-bold text-primary">{formatPrice(course.onlineCoursePrice, 'EGP', language)}</span>
        </div>
        <h3 className="mt-3 font-display text-xl font-semibold leading-tight tracking-tight" dir="auto">{course.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted-foreground" dir="auto">{course.description}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
          <span className="text-xs text-muted-foreground">{enrolled ? t('home.youHaveAccess') : t('home.selfPaced')}</span>
          <Link to={`/courses/${course.id}`}>
            <Button size="sm" variant={enrolled ? 'default' : 'outline'} className="group/btn rounded-full">
              {enrolled ? t('home.continue') : t('common.view')} <ArrowRight size={14} className="transition-transform ltr:group-hover/btn:translate-x-1 rtl:rotate-180 rtl:group-hover/btn:-translate-x-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function FeaturedBatchCard({ batch, enrolled }: { batch: BatchResponse; enrolled?: boolean }) {
  const { t, language } = useLanguage()
  return (
    <Card className="group h-full overflow-hidden border-border/70 bg-card/80 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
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
          {enrolled ? (
            <Badge className="bg-emerald-500/90 text-white backdrop-blur">{t('common.enrolled')}</Badge>
          ) : (
            <Badge variant="secondary" className="bg-background/80 text-foreground backdrop-blur">{t('common.batch')}</Badge>
          )}
        </div>
      </div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">{t('common.round', { round: batch.round })}</span>
          <span className="font-display text-xl font-bold text-primary">{formatPrice(batch.price, 'EGP', language)}</span>
        </div>
        <h3 className="mt-3 font-display text-xl font-semibold leading-tight tracking-tight" dir="auto">{batch.courseTitle}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted-foreground" dir="auto">{batch.description}</p>
        <div className="mt-4 space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><Calendar size={14} className="text-primary" /><span>{formatDate(batch.startDate, language)}</span></div>
          <div className="flex items-center gap-2"><MapPin size={14} className="text-primary" /><span className="truncate" dir="auto">{batch.locationName || t('common.tba')}</span></div>
          <div className="flex items-center gap-2"><Clock size={14} className="text-primary" /><span>{t('common.seatsCount', { capacity: batch.capacity, max: batch.maxCapacity })}</span></div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
          <span className="text-xs text-muted-foreground">{enrolled ? t('home.seatReserved') : ''}</span>
          <Link to={`/batches/${batch.id}`}>
            <Button size="sm" variant={enrolled ? 'default' : 'outline'} className="group/btn rounded-full">
              {enrolled ? t('home.viewBatch') : t('common.view')} <ArrowRight size={14} className="transition-transform ltr:group-hover/btn:translate-x-1 rtl:rotate-180 rtl:group-hover/btn:-translate-x-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function RafiqOrbit({ image, reduce }: { image: string; reduce: boolean }) {
  const { t } = useLanguage()
  const letters = ['R', 'A', 'F', 'I', 'Q']
  return (
    <div className="relative aspect-square w-full max-w-[420px]" dir="ltr">
      <div className="absolute inset-[10%] rounded-full bg-primary/15 blur-2xl" />
      <div className="absolute inset-0 rounded-full border border-primary/15" />
      <div className="absolute inset-[6%] rounded-full border border-dashed border-primary/20" />

      <motion.div
        className="absolute inset-0"
        animate={reduce ? {} : { rotate: 360 }}
        transition={reduce ? undefined : { duration: 26, repeat: Infinity, ease: 'linear' }}
      >
        {letters.map((letter, i) => {
          const angle = (i * 360) / letters.length - 90
          const radius = 46
          const rad = (angle * Math.PI) / 180
          const x = 50 + radius * Math.cos(rad)
          const y = 50 + radius * Math.sin(rad)
          return (
            <div
              key={`${letter}-${i}`}
              className="absolute"
              style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
            >
              <motion.span
                animate={reduce ? {} : { rotate: -360 }}
                transition={reduce ? undefined : { duration: 26, repeat: Infinity, ease: 'linear' }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/20 bg-card/90 font-display text-lg font-bold text-primary shadow-lg shadow-primary/10 backdrop-blur sm:h-14 sm:w-14 sm:text-2xl"
                style={{ display: 'inline-flex' }}
              >
                {letter}
              </motion.span>
            </div>
          )
        })}
      </motion.div>

      {!reduce && (
        <motion.div className="absolute inset-[6%]" animate={{ rotate: -360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}>
          <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_0_6px_rgba(45,212,191,0.12)]" />
          <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-teal-400/80" />
        </motion.div>
      )}

      <div className="absolute inset-[18%] rounded-full border-4 border-background bg-muted shadow-2xl shadow-primary/15 ring-1 ring-primary/15">
        <img src={image} alt={t('home.heroImageAlt')} className="h-full w-full rounded-full object-cover" loading="lazy" />
        <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/20" />
      </div>

      <motion.div
        animate={reduce ? {} : { y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -end-2 bottom-[14%] rounded-2xl border border-border/70 bg-card/90 px-4 py-3 text-center shadow-xl backdrop-blur"
      >
        <p className="font-display text-sm font-bold text-primary" dir="ltr">R A F I Q</p>
        <p className="text-[11px] text-muted-foreground" dir="auto">{t('brand.orbitMotif')}</p>
      </motion.div>
    </div>
  )
}

function CategoryCarousel({ categories, reduce }: { categories: { id: number; name: string }[]; reduce: boolean }) {
  const { t, isRTL } = useLanguage()
  const scroller = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const items = useMemo(() => categories.length ? categories : [
    { id: -1, name: t('home.fallbackCategories.design') },
    { id: -2, name: t('home.fallbackCategories.development') },
    { id: -3, name: t('home.fallbackCategories.business') },
    { id: -4, name: t('home.fallbackCategories.marketing') },
    { id: -5, name: t('home.fallbackCategories.data') },
  ], [categories, t])

  const update = () => {
    const el = scroller.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    const offset = Math.abs(el.scrollLeft)
    setCanPrev(offset > 8)
    setCanNext(offset < maxScroll - 8)
  }

  useEffect(() => {
    update()
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    el.addEventListener('scroll', update, { passive: true })
    return () => { ro.disconnect(); el.removeEventListener('scroll', update) }
  }, [items.length, isRTL])

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    const amount = Math.max(280, Math.floor(el.clientWidth * 0.75))
    const signed = isRTL ? -dir * amount : dir * amount
    el.scrollBy({ left: signed, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background to-transparent" />

      <div ref={scroller} className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((cat, i) => {
          const s = catStyles[i % catStyles.length]
          return (
            <motion.div
              key={cat.id}
              className="snap-start"
              initial={reduce ? undefined : { opacity: 0, y: 20 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: Math.min(i * 0.05, 0.35) }}
            >
              <Link to={cat.id > 0 ? `/courses?categoryId=${cat.id}` : '/courses'} className="group block [perspective:1000px]">
                <motion.div
                  whileHover={reduce ? {} : { rotateY: isRTL ? 8 : -8, rotateX: 7, y: -8, scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  className={cn(
                    'relative flex h-[210px] w-[250px] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-border/70 bg-gradient-to-br p-6 shadow-sm ring-1 backdrop-blur-sm transition-shadow duration-500 group-hover:shadow-2xl',
                    s.from, s.to, s.ring, s.glow
                  )}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div className="pointer-events-none absolute -end-8 -top-8 h-32 w-32 rounded-full bg-white/25 blur-2xl dark:bg-white/5" />
                  <div className="pointer-events-none absolute -bottom-6 -start-6 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.35),transparent_45%)] dark:bg-[linear-gradient(135deg,rgba(255,255,255,0.06),transparent_45%)]" />
                  <div className="relative flex items-start justify-between">
                    <div className={cn('flex h-13 w-13 items-center justify-center rounded-2xl bg-card/80 shadow-sm ring-1 ring-border/60 backdrop-blur', s.icon)}>
                      <Layers3 size={24} />
                    </div>
                    <span className="rounded-full bg-card/70 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground ring-1 ring-border/60 backdrop-blur">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="relative" style={{ transform: 'translateZ(22px)' }}>
                    <p className="font-display text-2xl font-bold tracking-tight" dir="auto">{cat.name}</p>
                    <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                      {t('home.explorePath')} <ArrowRight size={14} className="transition duration-300 ltr:group-hover:translate-x-1.5 rtl:rotate-180 rtl:group-hover:-translate-x-1.5" />
                    </p>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <Button variant="outline" size="icon" className="rounded-full" onClick={() => scrollBy(-1)} disabled={!canPrev} aria-label={t('home.prevCategories')}>
          <ChevronLeft size={18} className="rtl:rotate-180" />
        </Button>
        <Button variant="outline" size="icon" className="rounded-full" onClick={() => scrollBy(1)} disabled={!canNext} aria-label={t('home.nextCategories')}>
          <ChevronRight size={18} className="rtl:rotate-180" />
        </Button>
      </div>
    </div>
  )
}
