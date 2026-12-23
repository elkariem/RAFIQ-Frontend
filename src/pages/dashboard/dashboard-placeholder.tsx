import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { labelRole } from '@/lib/labels'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function DashboardPlaceholder({ title }: { title: string }) {
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const roles = user?.roles.length ? user.roles.map((r) => labelRole(r, language)).join(language === 'ar' ? '، ' : ', ') : t('placeholders.noRoles')
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('nav.dashboard')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">{t('placeholders.signedInAs', { name: user?.name ?? '', roles })}</p>
      </div>
      <Card>
        <CardHeader><CardTitle>{t('placeholders.solidFoundation')}</CardTitle></CardHeader>
        <CardContent className="text-sm leading-7 text-muted-foreground">
          {t('placeholders.notice')}
        </CardContent>
      </Card>
    </div>
  )
}
