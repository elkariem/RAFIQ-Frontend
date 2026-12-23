import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { GraduationCap } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { profileService } from '@/services/profile.service'
import { useLanguage } from '@/app/language-provider'
import { initials } from '@/lib/utils'

export function InstructorsPage() {
  const { t } = useLanguage()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['instructors'],
    queryFn: async () => { try { return await profileService.getInstructors() } catch (e) { if (isAxiosError(e) && e.response?.status === 404) return []; throw e } },
  })

  return (
    <div className="container-app py-10">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">{t('instructors.kicker')}</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">{t('instructors.title')}</h1>
        <p className="mt-3 text-muted-foreground">{t('instructors.subtitle')}</p>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <div className="flex min-h-[200px] items-center justify-center"><Spinner className="h-7 w-7" /></div>
        ) : isError || !data || data.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">{t('instructors.empty')}</CardContent></Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((inst: any) => (
              <Card key={inst.id} className="transition hover:-translate-y-1">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 font-display font-bold text-primary">
                    {initials(inst.name)}
                  </div>
                  <div>
                    <p className="font-display font-semibold" dir="auto">{inst.name}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><GraduationCap size={14} />{t('roles.Instructor')}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
