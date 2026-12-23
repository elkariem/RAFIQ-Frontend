import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock, GraduationCap, Mail, MapPin, MessageCircle, Phone, ShieldCheck, Sparkles, Target, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PlaceholderPage } from '@/components/shared/placeholder-page'
import { useLanguage } from '@/app/language-provider'

export function CoursesPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('courses.onlineTab')} description={t('courses.subtitle')} />
}
export function CourseDetailsPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('courses.contentHeading')} description={t('courses.notFoundDesc')} />
}
export function BatchDetailsPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('batches.schedule')} description={t('batches.notFoundDesc')} />
}
export function InstructorsPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('instructors.kicker')} description={t('instructors.subtitle')} />
}

const valueIcons = [Target, Users, ShieldCheck]
const highlightIcons = [BookOpen, GraduationCap, Sparkles]

export function AboutPage() {
  const { t, tRaw } = useLanguage()
  const values = tRaw<Array<{ title: string; text: string }>>('about.values')
  const highlights = tRaw<Array<{ label: string; value: string }>>('about.highlights')

  return (
    <div className="pb-16">
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="hero-mesh noise-overlay pointer-events-none absolute inset-0 -z-10" />
        <div className="grid-lines pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_30%,black,transparent)]" />
        <div className="container-app py-14 md:py-20">
          <div className="max-w-3xl">
            <p className="section-kicker">{t('about.kicker')}</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
              {t('about.titleStart')} <span className="text-gradient">{t('about.titleHighlight')}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{t('about.subtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/courses"><Button size="lg" className="rounded-full px-7">{t('about.exploreCourses')} <ArrowRight size={16} className="rtl:rotate-180" /></Button></Link>
              <Link to="/community"><Button size="lg" variant="outline" className="rounded-full bg-card/50 px-7">{t('about.meetCommunity')}</Button></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-app py-14 md:py-20">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="section-kicker">{t('about.storyKicker')}</p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight">{t('about.storyTitle')}</h2>
            <div className="mt-6 space-y-4 text-base leading-8 text-muted-foreground">
              <p>{t('about.storyP1')}</p>
              <p>{t('about.storyP2')}</p>
              <p>{t('about.storyP3')}</p>
            </div>
          </div>
          <div className="grid gap-4">
            {highlights.map((item, i) => {
              const Icon = highlightIcons[i % highlightIcons.length]
              return (
                <Card key={i} className="border-border/70 bg-card/80">
                  <CardContent className="flex items-start gap-4 p-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                      <Icon size={22} />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold">{item.label}</p>
                      <p className="mt-1 text-sm leading-7 text-muted-foreground">{item.value}</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section className="container-app pb-4">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="section-kicker justify-center">{t('about.valuesKicker')}</p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight">{t('about.valuesTitle')}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{t('about.valuesSubtitle')}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {values.map((v, i) => {
            const Icon = valueIcons[i % valueIcons.length]
            return (
              <Card key={i} className="border-border/70 bg-gradient-to-b from-card to-muted/20 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5">
                <CardContent className="p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold">{v.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{v.text}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export function ContactPage() {
  const { t, tRaw } = useLanguage()
  const channels = [
    { icon: Mail, label: t('contact.channels.emailLabel'), value: 'support@rafiq-learning.com', href: 'mailto:support@rafiq-learning.com', note: t('contact.channels.emailNote'), dir: 'ltr' as const },
    { icon: Phone, label: t('contact.channels.phoneLabel'), value: '+20 100 555 0142', href: 'tel:+201005550142', note: t('contact.channels.phoneNote'), dir: 'ltr' as const },
    { icon: MapPin, label: t('contact.channels.locationLabel'), value: t('contact.channels.locationValue'), note: t('contact.channels.locationNote'), dir: 'auto' as const },
  ]

  const topics = tRaw<string[]>('contact.topics')

  return (
    <div className="pb-16">
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="hero-mesh noise-overlay pointer-events-none absolute inset-0 -z-10" />
        <div className="grid-lines pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_30%,black,transparent)]" />
        <div className="container-app py-14 md:py-20">
          <div className="max-w-3xl">
            <p className="section-kicker">{t('contact.kicker')}</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
              {t('contact.titleStart')} <span className="text-gradient">{t('contact.titleHighlight')}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{t('contact.subtitle')}</p>
          </div>
        </div>
      </section>

      <section className="container-app py-14 md:py-20">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-4">
            {channels.map((c) => (
              <Card key={c.label} className="border-border/70 bg-card/80">
                <CardContent className="flex items-start gap-4 p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                    <c.icon size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{c.label}</p>
                    {c.href ? (
                      <a href={c.href} dir={c.dir} className="mt-1 block font-display text-lg font-semibold text-foreground transition hover:text-primary">{c.value}</a>
                    ) : (
                      <p dir={c.dir} className="mt-1 font-display text-lg font-semibold text-foreground">{c.value}</p>
                    )}
                    <p className="mt-1 text-sm text-muted-foreground">{c.note}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-border/70 bg-card/80">
            <CardContent className="p-7 md:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                <MessageCircle size={22} />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold tracking-tight">{t('contact.cardTitle')}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{t('contact.cardSubtitle')}</p>

              <div className="mt-6 space-y-3">
                {topics.map((topic) => (
                  <div key={topic} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{topic}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-border/60 bg-muted/20 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground"><Clock size={15} className="text-primary" />{t('contact.hoursTitle')}</div>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{t('contact.hoursText')}</p>
              </div>

              <a href="mailto:support@rafiq-learning.com?subject=RAFIQ%20Support%20Request" className="mt-6 inline-flex">
                <Button size="lg" className="rounded-full px-7">{t('contact.emailSupportBtn')} <ArrowRight size={16} className="rtl:rotate-180" /></Button>
              </a>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}

export function RegisterPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('auth.register.title')} description={t('auth.register.subtitle')} />
}
export function ForgotPasswordPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('auth.forgot.title')} description={t('auth.forgot.subtitle')} />
}
export function ResetPasswordPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('auth.reset.title')} description={t('auth.reset.subtitle')} />
}
export function ConfirmEmailPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('auth.confirmEmail.title')} description={t('auth.confirmEmail.subtitle')} />
}
export function NotFoundPage() {
  const { t } = useLanguage()
  return <PlaceholderPage title={t('notFound.title')} description={t('notFound.description')} />
}
