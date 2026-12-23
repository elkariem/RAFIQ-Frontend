import { Link } from 'react-router-dom'
import { ArrowRight, Construction } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/app/language-provider'

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  const { t } = useLanguage()
  return (
    <div className="container-app py-16">
      <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-card p-8 text-center shadow-[var(--shadow)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
          <Construction size={24} />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-3 leading-7 text-muted-foreground">{description}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/"><Button variant="outline">{t('common.backToHome')} <ArrowRight size={16} className="rtl:rotate-180" /></Button></Link>
        </div>
      </div>
    </div>
  )
}
