import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Heart, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { wishlistService } from '@/services/wishlist.service'
import { formatPrice } from '@/lib/utils'
import { labelCourseType } from '@/lib/labels'
import { normalizeApiError } from '@/services/api-client'
import type { FavCourse } from '@/types/domain'
import { ResolvedImage } from '@/components/shared/resolved-image'

export function StudentWishlistPage() {
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const qc = useQueryClient()
  const wishlistId = user?.id ?? ''

  const { data, isLoading, isError } = useQuery({
    queryKey: ['wishlist', wishlistId],
    queryFn: () => wishlistService.get(wishlistId),
    enabled: !!wishlistId,
  })

  const removeMutation = useMutation({
    mutationFn: (course: FavCourse) => wishlistService.remove({ wishlistId, favCourseId: course.courseId, courseType: course.courseType }),
    onSuccess: () => { toast.success(t('student.wishlist.removedToast')); qc.invalidateQueries({ queryKey: ['wishlist', wishlistId] }) },
    onError: (err) => toast.error(normalizeApiError(err).message),
  })

  if (!wishlistId) return <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('student.wishlist.signInPrompt')}</CardContent></Card>

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('nav.studentDashboard')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('student.wishlist.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('student.wishlist.subtitle')}</p>
      </div>

      {isLoading ? <div className="flex min-h-[200px] items-center justify-center"><Spinner className="h-7 w-7" /></div> : isError ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('student.wishlist.loadError')}</CardContent></Card>
      ) : !data || (data.favCourses ?? []).length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary"><Heart size={22} /></div>
            <p className="mt-4 font-medium">{t('student.wishlist.emptyTitle')}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t('student.wishlist.emptyDesc')}</p>
            <Link to="/courses" className="mt-5 inline-block"><Button>{t('student.wishlist.browseCourses')}</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.favCourses.map((item) => (
            <Card key={`${item.courseType}-${item.courseId}`} className="overflow-hidden">
              <div className="aspect-[16/9] bg-muted">
                {item.thumbnail ? <ResolvedImage src={item.thumbnail} alt={item.title} className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><Heart size={24} /></div>}
              </div>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <Badge variant="secondary">{labelCourseType(item.courseType, language)}</Badge>
                  <span className="font-semibold text-primary">{formatPrice(item.price, 'EGP', language)}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold" dir="auto">{item.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground" dir="auto">{item.description}</p>
                <p className="mt-2 text-xs text-muted-foreground" dir="auto">{item.courseCategory}</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Link to={item.courseType === 'Online' ? `/courses/${item.courseId}` : `/batches/${item.courseId}`}><Button size="sm" variant="outline">{t('common.view')}</Button></Link>
                  <Button size="sm" variant="ghost" onClick={() => removeMutation.mutate(item)} disabled={removeMutation.isPending}><Trash2 size={15} />{t('student.wishlist.remove')}</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
