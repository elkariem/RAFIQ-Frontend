import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ExternalLink, GraduationCap, MapPin, Search, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { profileService } from '@/services/profile.service'
import { useLanguage } from '@/app/language-provider'
import { labelRole } from '@/lib/labels'
import { formatDate, initials } from '@/lib/utils'
import type { StudentProfileResponse } from '@/types/domain'
import { ResolvedImage } from '@/components/shared/resolved-image'

type RoleFilter = '' | 'Student' | 'Instructor'

export function CommunityPage() {
  const { t, language } = useLanguage()
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<RoleFilter>('')
  const [pageIndex, setPageIndex] = useState(1)
  const pageSize = 9

  const profilesQuery = useQuery({
    queryKey: ['community-profiles', { query, role, pageIndex, pageSize }],
    queryFn: async () => {
      try {
        return await profileService.getProfiles({ search: query || undefined, role: role || undefined, pageIndex, pageSize })
      } catch (e) {
        if (isAxiosError(e) && e.response?.status === 404) return { pageIndex, pageSize, count: 0, data: [] as StudentProfileResponse[] }
        throw e
      }
    },
  })

  const profiles = profilesQuery.data?.data ?? []
  const total = profilesQuery.data?.count ?? 0
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  const roleCountLabel =
    role === 'Student'
      ? t('community.countLabelStudents')
      : role === 'Instructor'
        ? t('community.countLabelInstructors')
        : t('community.countLabelAll')

  return (
    <div className="pb-16">
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="hero-mesh noise-overlay pointer-events-none absolute inset-0 -z-10" />
        <div className="grid-lines pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_30%,black,transparent)]" />
        <div className="container-app py-14 md:py-20">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/70 px-4 py-2 text-sm font-semibold text-primary backdrop-blur">
              <Users size={14} /> {t('community.badge')}
            </div>
            <h1 className="mt-6 font-display text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
              {t('community.titleStart')} <span className="text-gradient">{t('community.titleHighlight')}</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{t('community.subtitle')}</p>
            <form className="mt-8 flex max-w-2xl flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); setPageIndex(1); setQuery(search.trim()) }}>
              <div className="relative flex-1">
                <Search size={16} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input className="h-12 rounded-xl bg-card/70 ps-10" placeholder={t('community.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Button size="lg" className="rounded-xl px-7" type="submit">{t('common.search')}</Button>
            </form>
          </motion.div>
        </div>
      </section>

      <div className="container-app mt-10">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="section-kicker">{t('community.kicker')}</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('community.heading')}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {([
              { value: '' as RoleFilter, label: t('community.roleFilterAll') },
              { value: 'Student' as RoleFilter, label: t('community.roleFilterStudents') },
              { value: 'Instructor' as RoleFilter, label: t('community.roleFilterInstructors') },
            ]).map((opt) => (
              <button
                key={opt.value || 'all'}
                type="button"
                onClick={() => { setRole(opt.value); setPageIndex(1) }}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${role === opt.value ? 'border-primary/30 bg-primary/10 text-primary' : 'border-border/70 bg-card/60 text-muted-foreground hover:text-foreground'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {!profilesQuery.isLoading && !profilesQuery.isError && (
          <p className="mb-5 text-sm text-muted-foreground">{total} {roleCountLabel}</p>
        )}

        {profilesQuery.isLoading ? (
          <div className="flex min-h-[260px] items-center justify-center rounded-[2rem] border border-border/60 bg-card/50"><Spinner className="h-8 w-8" /></div>
        ) : profilesQuery.isError ? (
          <div className="rounded-[2rem] border border-border/70 bg-card/60 p-10 text-center text-muted-foreground">{t('community.loadError')}</div>
        ) : profiles.length === 0 ? (
          <div className="rounded-[2rem] border border-border/70 bg-card/60 p-10 text-center text-muted-foreground">{t('community.empty')}</div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {profiles.map((profile, i) => {
                const isInstructor = (profile.role || '').toLowerCase().includes('instructor')
                return (
                  <motion.div key={profile.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.3) }}>
                    <Link to={`/community/${profile.id}`} className="group block h-full">
                      <Card className="h-full overflow-hidden border-border/70 bg-card/80 transition duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10">
                        <div className={`h-20 ${isInstructor ? 'bg-gradient-to-r from-primary/25 via-teal-400/15 to-transparent' : 'bg-gradient-to-r from-teal-400/15 via-primary/10 to-transparent'}`} />
                        <CardContent className="relative p-6 pt-0">
                          <div className="-mt-10 mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-muted text-xl font-bold text-primary shadow-lg">
                            {profile.profilePicture ? (
                              <ResolvedImage src={profile.profilePicture} alt={profile.userName} className="h-full w-full object-cover" loading="lazy" />
                            ) : initials(profile.userName)}
                          </div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-display text-xl font-semibold tracking-tight" dir="auto">{profile.userName}</h3>
                              <p className="mt-1 line-clamp-1 text-sm text-muted-foreground" dir="auto">
                                {profile.headline || (isInstructor ? t('community.instructorFallbackHeadline') : t('community.memberFallbackHeadline'))}
                              </p>
                            </div>
                            <Badge variant={isInstructor ? 'default' : 'secondary'} className={isInstructor ? 'bg-primary/12 text-primary hover:bg-primary/12' : ''}>
                              {isInstructor ? (
                                <span className="inline-flex items-center gap-1"><GraduationCap size={12} />{labelRole(profile.role || 'Instructor', language)}</span>
                              ) : labelRole(profile.role || 'Student', language)}
                            </Badge>
                          </div>
                          {profile.bio && <p className="mt-4 line-clamp-2 text-sm leading-7 text-muted-foreground" dir="auto">{profile.bio}</p>}
                          <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4">
                            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin size={13} /><span dir="auto">{profile.city || t('community.locationPrivate')}</span></span>
                            <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                              {t('community.viewProfile')} <ArrowRight size={14} className="transition-transform ltr:group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
            <div className="mt-9 flex items-center justify-between rounded-2xl border border-border/70 bg-card/60 px-4 py-3 backdrop-blur">
              <p className="text-sm text-muted-foreground">{t('common.pageOf', { page: profilesQuery.data?.pageIndex ?? pageIndex, total: totalPages })}</p>
              <div className="flex gap-2">
                <Button variant="outline" className="rounded-full" disabled={pageIndex <= 1} onClick={() => setPageIndex((p) => p - 1)}>{t('common.previous')}</Button>
                <Button variant="outline" className="rounded-full" disabled={pageIndex >= totalPages} onClick={() => setPageIndex((p) => p + 1)}>{t('common.next')}</Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export function PublicProfilePage() {
  const { id } = useParams()
  const { t, language } = useLanguage()
  const profileId = Number(id)
  const profileQuery = useQuery({
    queryKey: ['public-profile', profileId],
    queryFn: () => profileService.getProfile(profileId),
    enabled: Number.isFinite(profileId) && profileId > 0,
    retry: 0,
  })

  if (!Number.isFinite(profileId) || profileId <= 0) return <div className="container-app py-16"><p className="text-muted-foreground">{t('community.invalidProfile')}</p></div>
  if (profileQuery.isLoading) return <div className="container-app flex min-h-[50vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>
  if (profileQuery.isError || !profileQuery.data) {
    return (
      <div className="container-app py-16">
        <Link to="/community" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} className="rtl:rotate-180" />{t('common.backToCommunity')}
        </Link>
        <div className="mt-6 rounded-2xl border border-border bg-card p-8">
          <h1 className="font-display text-2xl font-bold">{t('community.notFoundTitle')}</h1>
          <p className="mt-2 text-muted-foreground">{t('community.notFoundDesc')}</p>
        </div>
      </div>
    )
  }

  const toExternalUrl = (url?: string | null) => {
    const trimmed = url?.trim()
    if (!trimmed) return undefined
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    if (trimmed.startsWith('//')) return `https:${trimmed}`
    return `https://${trimmed}`
  }

  const p = profileQuery.data
  const isInstructor = (p.role || '').toLowerCase().includes('instructor')
  const socials = [
    { label: 'LinkedIn', href: toExternalUrl(p.linkedInUrl) },
    { label: 'X / Twitter', href: toExternalUrl(p.twitterUrl) },
    { label: 'Facebook', href: toExternalUrl(p.facebookUrl) },
    { label: 'Instagram', href: toExternalUrl(p.instagramUrl) },
  ].filter((s) => !!s.href)

  return (
    <div className="container-app py-10">
      <Link to="/community" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} className="rtl:rotate-180" />{t('common.backToCommunity')}
      </Link>

      <div className="relative mt-6 overflow-hidden rounded-[2.5rem] border border-border/70 bg-card">
        <div className={`h-32 ${isInstructor ? 'bg-gradient-to-r from-primary/25 via-teal-400/15 to-transparent' : 'bg-gradient-to-r from-teal-400/15 via-primary/10 to-transparent'}`} />
        <div className="hero-mesh pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative px-6 pb-8 md:px-10">
          <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="h-28 w-28 overflow-hidden rounded-3xl border-4 border-card bg-muted text-3xl font-bold text-primary shadow-xl">
                {p.profilePicture ? <ResolvedImage src={p.profilePicture} alt={p.userName} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center">{initials(p.userName)}</div>}
              </div>
              <div>
                <Badge variant="secondary" className={`mb-2 ${isInstructor ? 'bg-primary/12 text-primary' : ''}`}>
                  {isInstructor ? (
                    <span className="inline-flex items-center gap-1"><GraduationCap size={12} />{labelRole(p.role || 'Instructor', language)}</span>
                  ) : labelRole(p.role || 'Student', language)}
                </Badge>
                <h1 className="font-display text-4xl font-bold tracking-tight" dir="auto">{p.userName}</h1>
                <p className="mt-2 text-lg text-muted-foreground" dir="auto">
                  {p.headline || (isInstructor ? t('community.instructorFallbackHeadline') : t('community.memberFallbackHeadline'))}
                </p>
              </div>
            </div>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a key={s.label} href={s.href!} target="_blank" rel="noreferrer">
                    <Button variant="outline" size="sm" className="rounded-full"><ExternalLink size={14} />{s.label}</Button>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <Card className="border-border/70 bg-card/80">
          <CardContent className="p-6 md:p-8">
            <h2 className="font-display text-2xl font-bold">{t('community.aboutMember', { name: p.userName.split(' ')[0] })}</h2>
            <p className="mt-4 whitespace-pre-line leading-8 text-muted-foreground" dir="auto">{p.bio || t('community.noBio')}</p>
          </CardContent>
        </Card>
        <Card className="h-fit border-border/70 bg-card/80">
          <CardContent className="space-y-3 p-6">
            <h2 className="font-display text-xl font-bold">{t('community.profileDetails')}</h2>
            <Detail label={t('common.role')} value={labelRole(p.role, language)} />
            <Detail label={t('common.email')} value={p.email || t('common.dash')} dir="ltr" />
            <Detail label={t('common.phone')} value={p.phoneNumber || t('common.dash')} dir="ltr" />
            <Detail label={t('common.city')} value={p.city || t('common.dash')} />
            <Detail label={t('common.dateOfBirth')} value={p.dateOfBirth ? formatDate(p.dateOfBirth, language) : t('common.dash')} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export const StudentsPage = CommunityPage

function Detail({ label, value, dir }: { label: string; value: string; dir?: 'ltr' | 'rtl' | 'auto' }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground ltr:uppercase">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-foreground" dir={dir ?? 'auto'}>{value}</p>
    </div>
  )
}
