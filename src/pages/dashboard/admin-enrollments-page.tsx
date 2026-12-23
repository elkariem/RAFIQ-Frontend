import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { adminService } from '@/services/admin.service'
import { useLanguage } from '@/app/language-provider'
import { labelEnrollmentStatus } from '@/lib/labels'
import { formatDate } from '@/lib/utils'
import { isAxiosError } from 'axios'

const emptyPage = (pageIndex: number, pageSize: number) => ({ pageIndex, pageSize, count: 0, data: [] as any[] })
const ignore404 = async <T,>(p: Promise<T>, fallback: T): Promise<T> => {
  try { return await p } catch (e) { if (isAxiosError(e) && e.response?.status === 404) return fallback; throw e }
}

type Tab = 'online' | 'batch'

export function AdminEnrollmentsPage() {
  const { t, language } = useLanguage()
  const [tab, setTab] = useState<Tab>('online')
  const [pageIndex, setPageIndex] = useState(1)
  const pageSize = 10

  const online = useQuery({ queryKey: ['admin-online-enrollments', pageIndex, pageSize], queryFn: () => ignore404(adminService.getOnlineEnrollments({ pageIndex, pageSize }), emptyPage(pageIndex, pageSize)), enabled: tab === 'online' })
  const batch = useQuery({ queryKey: ['admin-batch-enrollments', pageIndex, pageSize], queryFn: () => ignore404(adminService.getBatchEnrollments({ pageIndex, pageSize }), emptyPage(pageIndex, pageSize)), enabled: tab === 'batch' })

  const active = tab === 'online' ? online : batch
  const data = active.data
  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / pageSize))

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('nav.adminDashboard')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('admin.enrollments.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('admin.enrollments.subtitle')}</p>
      </div>

      <div className="flex gap-2">
        <Button variant={tab === 'online' ? 'default' : 'outline'} onClick={() => { setTab('online'); setPageIndex(1) }}>{t('common.online')}</Button>
        <Button variant={tab === 'batch' ? 'default' : 'outline'} onClick={() => { setTab('batch'); setPageIndex(1) }}>{t('common.batch')}</Button>
      </div>

      {active.isLoading ? <div className="flex min-h-[200px] items-center justify-center"><Spinner className="h-7 w-7" /></div> : active.isError || !data || data.data.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('admin.enrollments.empty')}</CardContent></Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-start font-medium">{t('common.id')}</th>
                    <th className="px-4 py-3 text-start font-medium">{tab === 'online' ? t('admin.enrollments.courseId') : t('admin.enrollments.batchId')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('admin.enrollments.studentId')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('common.status')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('common.createdAt')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((e: any) => (
                    <tr key={e.id} className="border-t border-border">
                      <td className="px-4 py-3" dir="ltr">{e.id}</td>
                      <td className="px-4 py-3" dir="ltr">{tab === 'online' ? e.courseId : e.batchId}</td>
                      <td className="px-4 py-3 text-muted-foreground" dir="ltr">{e.studentId}</td>
                      <td className="px-4 py-3"><Badge variant="secondary">{labelEnrollmentStatus(e.enrollmentStatus, language)}</Badge></td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(e.createdAt, language)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">{t('common.pageOfTotal', { page: data.pageIndex, total: totalPages, count: data.count })}</p>
            <div className="flex gap-2">
              <Button variant="outline" disabled={pageIndex <= 1} onClick={() => setPageIndex((p) => p - 1)}>{t('common.previous')}</Button>
              <Button variant="outline" disabled={pageIndex >= totalPages} onClick={() => setPageIndex((p) => p + 1)}>{t('common.next')}</Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
