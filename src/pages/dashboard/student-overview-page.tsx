import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BookOpen, Compass, GraduationCap, Heart, Sparkles, UserCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { profileService } from '@/services/profile.service'
import { wishlistService } from '@/services/wishlist.service'
import { adminService } from '@/services/admin.service'

export function StudentOverviewPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const dashboardQuery = useQuery({ queryKey: ['student-dashboard'], queryFn: adminService.getStudentDashboard })
  const profileQuery = useQuery({ queryKey: ['my-profile'], queryFn: profileService.getMyProfile, retry: 0 })
  const wishlistQuery = useQuery({ queryKey: ['wishlist', user?.id], queryFn: () => wishlistService.get(user!.id), enabled: !!user?.id })

  const dashboard = dashboardQuery.data
  const name = (dashboard?.userName || user?.name || '').split(/[\s_]+/)[0]

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 backdrop-blur-sm md:p-8 xl:min-h-[260px] xl:p-10">
        <div className="hero-mesh pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 start-1/3 h-40 w-40 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="section-kicker">{t('student.overview.kicker')}</p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl xl:text-6xl">
              {name ? t('student.overview.welcomeNamed', { name }) : t('student.overview.welcome')}<span className="text-gradient">.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {t('student.overview.subtitle')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/courses"><Button size="lg" className="rounded-full px-7">{t('student.overview.browseCatalog')} <ArrowRight size={16} className="rtl:rotate-180" /></Button></Link>
              <Link to="/dashboard/student/courses"><Button size="lg" variant="outline" className="rounded-full bg-card/50 px-7">{t('student.overview.myLearning')}</Button></Link>
              <Link to="/dashboard/student/wishlist"><Button size="lg" variant="outline" className="rounded-full bg-card/50 px-7">{t('student.overview.wishlist')}</Button></Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-full sm:max-w-md">
            <div className="rounded-2xl border border-border/70 bg-background/65 p-4 backdrop-blur">
              <div className="flex items-center gap-2 text-primary"><BookOpen size={16} /><span className="text-xs font-medium text-muted-foreground">{t('common.online')}</span></div>
              <p className="mt-3 font-display text-3xl font-bold">{dashboardQuery.isLoading ? '…' : dashboard?.totalOnlineEnrollment ?? 0}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t('student.overview.enrolledCourses')}</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/65 p-4 backdrop-blur">
              <div className="flex items-center gap-2 text-primary"><GraduationCap size={16} /><span className="text-xs font-medium text-muted-foreground">{t('common.batches')}</span></div>
              <p className="mt-3 font-display text-3xl font-bold">{dashboardQuery.isLoading ? '…' : dashboard?.totalBatchEnrollment ?? 0}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t('student.overview.batchEnrollments')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={BookOpen} label={t('student.overview.statOnline')} value={dashboardQuery.isLoading ? '...' : String(dashboard?.totalOnlineEnrollment ?? 0)} hint={t('student.overview.statOnlineHint')} />
        <StatCard icon={GraduationCap} label={t('student.overview.statBatches')} value={dashboardQuery.isLoading ? '...' : String(dashboard?.totalBatchEnrollment ?? 0)} hint={t('student.overview.statBatchesHint')} />
        <StatCard icon={Heart} label={t('student.overview.statSaved')} value={String(wishlistQuery.data?.favCourses?.length ?? 0)} hint={t('student.overview.statSavedHint')} />
        <StatCard icon={UserCircle2} label={t('student.overview.statProfile')} value={profileQuery.data ? t('student.overview.profileReady') : profileQuery.isLoading ? t('common.loading') : t('student.overview.profileNotFound')} hint={t('student.overview.statProfileHint')} />
      </div>

      {dashboardQuery.isError && (
        <Card className="border-destructive/20 bg-destructive/5"><CardContent className="p-4 text-sm text-destructive">{t('student.overview.dashboardError')}</CardContent></Card>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-border/70 bg-card/80">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-primary"><UserCircle2 size={18} /><CardTitle>{t('student.overview.profileSummary')}</CardTitle></div>
          </CardHeader>
          <CardContent>
            {profileQuery.isLoading ? <Spinner /> : profileQuery.data ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Info label={t('common.name')} value={profileQuery.data.userName} />
                <Info label={t('common.email')} value={profileQuery.data.email} dir="ltr" />
                <Info label={t('common.phone')} value={profileQuery.data.phoneNumber} dir="ltr" />
                <Info label={t('common.city')} value={profileQuery.data.city || t('common.dash')} />
                <div className="sm:col-span-2"><Info label={t('common.headline')} value={profileQuery.data.headline || t('common.dash')} /></div>
                <div className="pt-1 sm:col-span-2"><Link to="/dashboard/student/profile"><Button variant="outline" className="rounded-full">{t('student.overview.editProfile')}</Button></Link></div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border/80 p-8 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{t('student.overview.profileUnavailableTitle')}</p>
                <p className="mt-2">{t('student.overview.profileUnavailableDesc')}</p>
                <div className="pt-4"><Link to="/dashboard/student/profile"><Button variant="outline" className="rounded-full">{t('student.overview.openProfile')}</Button></Link></div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/80">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-primary"><Compass size={18} /><CardTitle>{t('student.overview.whatsNext')}</CardTitle></div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p className="leading-7">{t('student.overview.whatsNextDesc')}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <QuickLink to="/courses" icon={BookOpen} title={t('student.overview.browseCatalog')} desc={t('student.overview.quickBrowseDesc')} />
              <QuickLink to="/dashboard/student/courses" icon={GraduationCap} title={t('student.overview.myLearning')} desc={t('student.overview.quickLearningDesc')} />
              <QuickLink to="/dashboard/student/wishlist" icon={Heart} title={t('student.overview.wishlist')} desc={t('student.overview.quickWishlistDesc')} />
              <QuickLink to="/dashboard/student/profile" icon={UserCircle2} title={t('nav.student.profile')} desc={t('student.overview.quickProfileDesc')} />
            </div>
            {dashboard && (dashboard.myCourses.length > 0 || dashboard.myBatches.length > 0) && (
              <div className="rounded-2xl border border-border/70 bg-gradient-to-r from-primary/8 via-transparent to-teal-400/8 p-4">
                <div className="flex items-center gap-2 text-foreground"><Sparkles size={16} className="text-primary" /><p className="font-medium">{t('student.overview.snapshotTitle')}</p></div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t('student.overview.snapshotText', { courses: dashboard.myCourses.length, batches: dashboard.myBatches.length })}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, hint }: { icon: typeof BookOpen; label: string; value: string; hint: string }) {
  return (
    <Card className="group border-border/70 bg-card/80 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10 transition group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon size={20} />
          </div>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-2xl font-bold tracking-tight">{value}</p>
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  )
}

function Info({ label, value, dir }: { label: string; value: string; dir?: 'ltr' | 'rtl' | 'auto' }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground ltr:uppercase">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground" dir={dir ?? 'auto'}>{value}</p>
    </div>
  )
}

function QuickLink({ to, icon: Icon, title, desc }: { to: string; icon: typeof BookOpen; title: string; desc: string }) {
  return (
    <Link to={to} className="group rounded-2xl border border-border/70 bg-background/50 p-4 transition hover:-translate-y-0.5 hover:border-primary/25 hover:bg-accent/40">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={18} /></div>
        <div className="min-w-0">
          <p className="font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
    </Link>
  )
}
