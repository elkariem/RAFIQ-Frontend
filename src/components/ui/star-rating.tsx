import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/app/language-provider'

type Props = {
  value: number
  max?: number
  size?: number
  onChange?: (value: number) => void
  className?: string
}

export function StarRating({ value, max = 5, size = 16, onChange, className }: Props) {
  const { t } = useLanguage()
  return (
    <div className={cn('flex items-center gap-0.5', className)} aria-label={t('common.ratingAria', { value, max })}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < value
        const Comp = onChange ? 'button' : 'span'
        return (
          <Comp
            key={i}
            type={onChange ? 'button' : undefined}
            onClick={onChange ? () => onChange(i + 1) : undefined}
            className={cn(onChange && 'rounded-sm p-0.5 transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30')}
          >
            <Star
              size={size}
              className={cn(filled ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-muted-foreground/40')}
            />
          </Comp>
        )
      })}
    </div>
  )
}
