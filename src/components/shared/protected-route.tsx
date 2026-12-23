import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/features/auth/auth-context'
import type { AppRole } from '@/types/auth'

export function ProtectedRoute({ roles }: { roles?: AppRole[] }) {
  const { isAuthenticated, isReady, hasAnyRole, user } = useAuth()
  const location = useLocation()

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  if (!isAuthenticated) {
    const from = location.pathname.startsWith('/dashboard') ? undefined : location
    return <Navigate to="/login" replace state={from ? { from } : undefined} />
  }

  if (roles && roles.length > 0 && !hasAnyRole(roles)) {
    const dashboardPath = user?.roles.includes('Admin')
      ? '/dashboard/admin'
      : user?.roles.includes('Instructor')
        ? '/dashboard/instructor'
        : user?.roles.includes('Student')
          ? '/dashboard/student'
          : '/'
    return <Navigate to={dashboardPath} replace />
  }

  return <Outlet />
}
