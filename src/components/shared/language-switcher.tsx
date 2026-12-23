import { Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/app/language-provider'
import { cn } from '@/lib/utils'

export function LanguageSwitcher({
  variant = 'ghost',
  size = 'sm',
  className,
}: {
  variant?: 'ghost' | 'outline' | 'secondary'
  size?: 'sm' | 'default'
  className?: string
}) {
  const { language, toggleLanguage, t } = useLanguage()
  const label = language === 'en' ? t('common.switchToArabic') : t('common.switchToEnglish')

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={toggleLanguage}
      aria-label={t('common.switchLanguageAria')}
      title={t('common.language')}
      className={cn('rounded-full font-semibold', className)}
    >
      <Globe size={16} />
      <span lang={language === 'en' ? 'ar' : 'en'}>{label}</span>
    </Button>
  )
}
