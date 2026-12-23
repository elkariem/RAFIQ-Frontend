import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Menu, Moon, Sparkles, Sun, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LanguageSwitcher } from '@/components/shared/language-switcher'
import { useTheme } from '@/app/theme-provider'
import { useLanguage } from '@/app/language-provider'
import { useAuth } from '@/features/auth/auth-context'
import { cn } from '@/lib/utils'
import logo from '@/assets/images/newlogo.png'

export function PublicLayout() {
  const { theme, toggleTheme } = useTheme()
  const { t } = useLanguage()
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/courses', label: t('nav.courses') },
    { to: '/community', label: t('nav.community') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/', { replace: true })
  }

  const dashboardPath = user?.roles.includes('Admin')
    ? '/dashboard/admin'
    : user?.roles.includes('Instructor')
      ? '/dashboard/instructor'
      : '/dashboard/student'

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-2xl">
        <div className="container-app flex h-[4.25rem] items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-3">
            <img src={logo} alt={t('brand.logoAlt')} className="h-11 w-11 rounded-2xl bg-white object-contain p-0.5 shadow-md shadow-primary/10 ring-1 ring-border/60 transition duration-300 group-hover:scale-105" />
            <div className="leading-none">
              <span className="font-display text-xl font-bold tracking-tight">{t('brand.name')}</span>
              <p className="mt-1 hidden text-[10px] font-semibold text-muted-foreground sm:block">{t('brand.tagline')}</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-border/70 bg-card/60 p-1.5 shadow-sm backdrop-blur md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  cn('rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-all duration-300 hover:text-foreground', isActive && 'bg-primary text-primary-foreground shadow-md shadow-primary/20')
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <LanguageSwitcher variant="ghost" size="sm" />
            <Button variant="ghost" size="icon" className="rounded-full" onClick={toggleTheme} aria-label={t('common.toggleTheme')}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath}><Button variant="outline" className="rounded-full">{t('nav.dashboard')}</Button></Link>
                <Button variant="ghost" className="rounded-full" onClick={handleLogout}>{t('nav.logout')}</Button>
              </>
            ) : (
              <>
                <Link to="/login" state={{ from: location }}><Button variant="ghost" className="rounded-full">{t('nav.login')}</Button></Link>
                <Link to="/register"><Button className="rounded-full">{t('nav.register')} <ArrowRight size={15} className="rtl:rotate-180" /></Button></Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <LanguageSwitcher variant="ghost" size="sm" className="px-2.5" />
            <button className="inline-flex rounded-xl border border-border/70 bg-card/60 p-2.5 hover:bg-accent" onClick={() => setOpen((v) => !v)} aria-label={t('common.openMenu')}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-border/70 bg-background/95 px-4 py-4 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-1">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => cn('rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground', isActive && 'bg-accent text-foreground')}>
                  {l.label}
                </NavLink>
              ))}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <Button variant="outline" size="sm" onClick={toggleTheme}>{theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}</Button>
                {isAuthenticated ? (
                  <>
                    <Link to={dashboardPath} onClick={() => setOpen(false)}><Button size="sm">{t('nav.dashboard')}</Button></Link>
                    <Button variant="ghost" size="sm" onClick={handleLogout}>{t('nav.logout')}</Button>
                  </>
                ) : (
                  <>
                    <Link to="/login" state={{ from: location }} onClick={() => setOpen(false)}><Button variant="ghost" size="sm">{t('nav.login')}</Button></Link>
                    <Link to="/register" onClick={() => setOpen(false)}><Button size="sm">{t('nav.register')}</Button></Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="relative">
        <Outlet />
      </main>

      <footer className="relative overflow-hidden border-t border-border/70 bg-card/30">
        <div className="pointer-events-none absolute inset-0 hero-mesh opacity-40" />
        <div className="container-app relative grid gap-10 py-14 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <img src={logo} alt={t('brand.logoAlt')} className="h-10 w-10 rounded-2xl bg-white object-contain p-0.5 shadow-md shadow-primary/10 ring-1 ring-border/60" />
              <div>
                <span className="font-display text-xl font-bold">{t('brand.name')}</span>
                <p className="text-xs text-muted-foreground">{t('brand.footerTagline')}</p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">{t('footer.description')}</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm text-primary">
              <Sparkles size={14} /> {t('brand.motto')}
            </div>
          </div>
          <div>
            <p className="font-display text-sm font-semibold">{t('footer.platformHeading')}</p>
            <div className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground">
              <Link to="/courses" className="transition hover:text-foreground">{t('footer.exploreCourses')}</Link>
              <Link to="/community" className="transition hover:text-foreground">{t('footer.community')}</Link>
              <Link to="/about" className="transition hover:text-foreground">{t('footer.about')}</Link>
            </div>
          </div>
          <div>
            <p className="font-display text-sm font-semibold">{t('footer.accountHeading')}</p>
            <div className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground">
              <Link to="/login" state={{ from: location }} className="transition hover:text-foreground">{t('footer.login')}</Link>
              <Link to="/register" className="transition hover:text-foreground">{t('footer.createAccount')}</Link>
              <Link to="/contact" className="transition hover:text-foreground">{t('footer.contact')}</Link>
            </div>
          </div>
        </div>
        <div className="relative border-t border-border/70 py-5">
          <div className="container-app flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
            <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
            <p className="text-xs">{t('footer.madeFor')}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
