import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Moon, Sun, X, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LanguageSwitcher } from '@/components/shared/language-switcher'
import { useTheme } from '@/app/theme-provider'
import { useLanguage } from '@/app/language-provider'
import { useAuth } from '@/features/auth/auth-context'
import { cn } from '@/lib/utils'
import logo from '@/assets/images/newlogo.png'

export type DashboardNavLink = { to: string; label: string; icon?: LucideIcon; end?: boolean }

export function DashboardLayout({
  title,
  links,
}: {
  title: string
  links: DashboardNavLink[]
}) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 hero-mesh opacity-35" />
      <div className="flex min-h-screen">
        <aside className="hidden w-[18rem] shrink-0 border-e border-border/70 bg-sidebar/85 backdrop-blur-xl lg:flex lg:flex-col">
          <div className="p-5 pb-4">
            <Link to="/" className="group flex items-center gap-3 rounded-2xl px-1 py-1">
              <img src={logo} alt={t('brand.logoAlt')} className="h-11 w-11 rounded-2xl bg-white object-contain p-0.5 shadow-md shadow-primary/10 ring-1 ring-border/60 transition duration-300 group-hover:scale-105" />
              <div>
                <p className="font-display text-lg font-bold tracking-tight">{t('brand.name')}</p>
                <p className="text-xs text-muted-foreground">{title}</p>
              </div>
            </Link>
          </div>

          <div className="mt-2 px-5 text-[11px] font-semibold text-muted-foreground">{t('nav.sidebarLabel')}</div>
          <nav className="mt-3 flex-1 space-y-1.5 px-3">
            {links.map((l) => {
              const Icon = l.icon
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end ?? true}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-accent hover:text-foreground',
                      isActive && 'bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary hover:text-primary-foreground',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg bg-background/70 text-foreground/70 transition', isActive && 'bg-white/15 text-primary-foreground')}>
                        {Icon ? <Icon size={15} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                      </span>
                      <span>{l.label}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-auto border-t border-border/70 p-4">
            <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
              <p className="text-[11px] font-semibold text-muted-foreground">{t('nav.signedIn')}</p>
              <p className="mt-2 truncate text-sm font-semibold">{user?.name || t('brand.userFallback')}</p>
              <p className="truncate text-xs text-muted-foreground" dir="ltr">{user?.email}</p>
            </div>
            <Link to="/" className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground">{t('common.backToSite')}</Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border/60 bg-background/75 backdrop-blur-2xl">
            <div className="flex h-[4.25rem] items-center justify-between gap-4 px-4 sm:px-6 xl:px-8">
              <div className="flex items-center gap-3">
                <button className="inline-flex rounded-xl border border-border/70 bg-card/60 p-2.5 lg:hidden" onClick={() => setMobileOpen((v) => !v)} aria-label={t('common.openMenu')}>
                  {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
                <div>
                  <p className="font-display text-lg font-semibold tracking-tight">{title}</p>
                  <p className="hidden text-xs text-muted-foreground sm:block">{t('nav.dashboardSubtitle')}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <LanguageSwitcher variant="ghost" size="sm" className="px-2.5 sm:px-3.5" />
                <Button variant="ghost" size="icon" className="rounded-full" onClick={toggleTheme} aria-label={t('common.toggleTheme')}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</Button>
                <Button variant="outline" size="sm" className="rounded-full" onClick={handleLogout}><LogOut size={15} /><span className="hidden sm:inline">{t('nav.logout')}</span></Button>
              </div>
            </div>
            {mobileOpen && (
              <div className="border-t border-border/60 bg-background/95 px-4 py-3 lg:hidden">
                <nav className="grid gap-1 sm:grid-cols-2">
                  {links.map((l) => {
                    const Icon = l.icon
                    return (
                      <NavLink key={l.to} to={l.to} end={l.end ?? true} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground', isActive && 'bg-primary text-primary-foreground')}>
                        {Icon && <Icon size={15} />}
                        {l.label}
                      </NavLink>
                    )
                  })}
                  <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">{t('common.backToSite')}</Link>
                </nav>
              </div>
            )}
          </header>

          <main className="flex-1 p-4 sm:p-6 xl:p-8">
            <div className="mx-auto max-w-[1600px]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
