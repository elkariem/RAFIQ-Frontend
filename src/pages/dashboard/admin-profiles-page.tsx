import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Eye } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { profileService } from '@/services/profile.service'
import { useLanguage } from '@/app/language-provider'
import { labelRole } from '@/lib/labels'

export function AdminProfilesPage() {
  const { t, language } = useLanguage()
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [role, setRole] = useState('')
  const [pageIndex, setPageIndex] = useState(1)
  const pageSize = 10

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-profiles', { search, role, pageIndex, pageSize }],
    queryFn: async () => {
      try { return await profileService.getProfiles({ search: search || undefined, role: role || undefined, pageIndex, pageSize }) }
      catch (e) { if (isAxiosError(e) && e.response?.status === 404) return { pageIndex, pageSize, count: 0, data: [] }; throw e }
    },
  })

  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / pageSize))

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">{t('nav.adminDashboard')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('admin.profiles.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('admin.profiles.subtitle')}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 md:flex-row">
        <form className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); setPageIndex(1); setSearch(searchInput.trim()) }}>
          <Input placeholder={t('admin.profiles.searchPlaceholder')} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          <Button type="submit" variant="secondary">{t('common.search')}</Button>
        </form>
        <select className="h-11 rounded-xl border border-input bg-card px-3 text-sm" value={role} onChange={(e) => { setPageIndex(1); setRole(e.target.value) }}>
          <option value="">{t('admin.profiles.allRoles')}</option>
          <option value="Student">{t('roles.Student')}</option>
          <option value="Instructor">{t('roles.Instructor')}</option>
        </select>
      </div>

      {isLoading ? <div className="flex min-h-[200px] items-center justify-center"><Spinner className="h-7 w-7" /></div> : isError || !data || data.data.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">{t('admin.profiles.empty')}</CardContent></Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-start font-medium">{t('common.name')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('common.email')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('common.phone')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('common.city')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('common.role')}</th>
                    <th className="px-4 py-3 text-start font-medium">{t('admin.profiles.profileCol')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((p) => (
                    <tr key={p.id} className="border-t border-border">
                      <td className="px-4 py-3 font-medium" dir="auto">{p.userName}</td>
                      <td className="px-4 py-3 text-muted-foreground" dir="ltr">{p.email}</td>
                      <td className="px-4 py-3 text-muted-foreground" dir="ltr">{p.phoneNumber}</td>
                      <td className="px-4 py-3 text-muted-foreground" dir="auto">{p.city || t('common.dash')}</td>
                      <td className="px-4 py-3"><Badge variant="secondary">{labelRole(p.role, language)}</Badge></td>
                      <td className="px-4 py-3">
                        <Link to={`/community/${p.id}`}><Button variant="outline" size="sm" className="rounded-full"><Eye size={14} />{t('admin.profiles.viewProfile')}</Button></Link>
                      </td>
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
