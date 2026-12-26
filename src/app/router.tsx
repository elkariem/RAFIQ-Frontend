import { useMemo, Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { BookOpen, CalendarDays, ClipboardCheck, GraduationCap, Heart, Layers3, LayoutDashboard, PlusCircle, UserCircle2, Users } from 'lucide-react'
import { useAuth } from '@/features/auth/auth-context'
import { useLanguage } from '@/app/language-provider'
import { PublicLayout } from '@/components/layout/public-layout'
import { DashboardLayout, type DashboardNavLink } from '@/components/layout/dashboard-layout'
import { ProtectedRoute } from '@/components/shared/protected-route'
import { Spinner } from '@/components/ui/spinner'
import { HomePage } from '@/pages/public/home-page'
import { LoginPage } from '@/pages/public/login-page'
import { RegisterPage } from '@/pages/public/register-page'
import { ForgotPasswordPage } from '@/pages/public/forgot-password-page'
import { ResetPasswordPage } from '@/pages/public/reset-password-page'
import { ConfirmEmailPage } from '@/pages/public/confirm-email-page'
import { CoursesPage } from '@/pages/public/courses-page'

const CourseDetailsPage = lazy(() => import('@/pages/public/course-details-page').then((m) => ({ default: m.CourseDetailsPage })))
const BatchDetailsPage = lazy(() => import('@/pages/public/batch-details-page').then((m) => ({ default: m.BatchDetailsPage })))
const CommunityPage = lazy(() => import('@/pages/public/students-page').then((m) => ({ default: m.CommunityPage })))
const PublicProfilePage = lazy(() => import('@/pages/public/students-page').then((m) => ({ default: m.PublicProfilePage })))
const AboutPage = lazy(() => import('@/pages/public/placeholder-pages').then((m) => ({ default: m.AboutPage })))
const ContactPage = lazy(() => import('@/pages/public/placeholder-pages').then((m) => ({ default: m.ContactPage })))
const NotFoundPage = lazy(() => import('@/pages/public/placeholder-pages').then((m) => ({ default: m.NotFoundPage })))
import { DashboardPlaceholder } from '@/pages/dashboard/dashboard-placeholder'

const StudentOverviewPage = lazy(() => import('@/pages/dashboard/student-overview-page').then((m) => ({ default: m.StudentOverviewPage })))
const StudentProfilePage = lazy(() => import('@/pages/dashboard/student-profile-page').then((m) => ({ default: m.StudentProfilePage })))
const StudentWishlistPage = lazy(() => import('@/pages/dashboard/student-wishlist-page').then((m) => ({ default: m.StudentWishlistPage })))
const StudentApplyInstructorPage = lazy(() => import('@/pages/dashboard/student-apply-instructor-page').then((m) => ({ default: m.StudentApplyInstructorPage })))
const StudentLearningPage = lazy(() => import('@/pages/dashboard/student-learning-page').then((m) => ({ default: m.StudentLearningPage })))
const StudentCourseLearningPage = lazy(() => import('@/pages/dashboard/student-course-learning-page').then((m) => ({ default: m.StudentCourseLearningPage })))
const AdminOverviewPage = lazy(() => import('@/pages/dashboard/admin-overview-page').then((m) => ({ default: m.AdminOverviewPage })))
const AdminApplicationsPage = lazy(() => import('@/pages/dashboard/admin-applications-page').then((m) => ({ default: m.AdminApplicationsPage })))
const AdminProfilesPage = lazy(() => import('@/pages/dashboard/admin-profiles-page').then((m) => ({ default: m.AdminProfilesPage })))
const AdminEnrollmentsPage = lazy(() => import('@/pages/dashboard/admin-enrollments-page').then((m) => ({ default: m.AdminEnrollmentsPage })))
const AdminBatchesPage = lazy(() => import('@/pages/dashboard/admin-batches-page').then((m) => ({ default: m.AdminBatchesPage })))
const AdminBatchManagePage = lazy(() => import('@/pages/dashboard/admin-batches-page').then((m) => ({ default: m.AdminBatchManagePage })))
const InstructorOverviewPage = lazy(() => import('@/pages/dashboard/instructor-overview-page').then((m) => ({ default: m.InstructorOverviewPage })))
const InstructorCoursesPage = lazy(() => import('@/pages/dashboard/instructor-courses-page').then((m) => ({ default: m.InstructorCoursesPage })))
const InstructorCourseManagePage = lazy(() => import('@/pages/dashboard/instructor-courses-page').then((m) => ({ default: m.InstructorCourseManagePage })))
const InstructorMyCoursesPage = lazy(() => import('@/pages/dashboard/instructor-content-pages').then((m) => ({ default: m.InstructorMyCoursesPage })))
const InstructorMyBatchesPage = lazy(() => import('@/pages/dashboard/instructor-content-pages').then((m) => ({ default: m.InstructorMyBatchesPage })))

function PageFallback() {
  return <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-7 w-7" /></div>
}

function DashboardRedirect() {
  const { user } = useAuth()
  const to = user?.roles.includes('Admin') ? '/dashboard/admin' : user?.roles.includes('Instructor') ? '/dashboard/instructor' : '/dashboard/student'
  return <Navigate to={to} replace />
}

export function AppRouter() {
  const { t } = useLanguage()

  const studentLinks = useMemo<DashboardNavLink[]>(() => [
    { to: '/dashboard/student', label: t('nav.student.overview'), icon: LayoutDashboard },
    { to: '/dashboard/student/profile', label: t('nav.student.profile'), icon: UserCircle2 },
    { to: '/dashboard/student/wishlist', label: t('nav.student.wishlist'), icon: Heart },
    { to: '/dashboard/student/courses', label: t('nav.student.learning'), icon: BookOpen },
    { to: '/dashboard/student/apply', label: t('nav.student.apply'), icon: GraduationCap },
  ], [t])

  const instructorLinks = useMemo<DashboardNavLink[]>(() => [
    { to: '/dashboard/instructor', label: t('nav.instructor.overview'), icon: LayoutDashboard },
    { to: '/dashboard/instructor/profile', label: t('nav.instructor.profile'), icon: UserCircle2 },
    { to: '/dashboard/instructor/my-courses', label: t('nav.instructor.myCourses'), icon: BookOpen },
    { to: '/dashboard/instructor/my-batches', label: t('nav.instructor.myBatches'), icon: CalendarDays },
    { to: '/dashboard/instructor/learning', label: t('nav.student.learning'), icon: GraduationCap },
    { to: '/dashboard/instructor/wishlist', label: t('nav.student.wishlist'), icon: Heart },
    { to: '/dashboard/instructor/courses', label: t('nav.instructor.createCourse'), icon: PlusCircle },
  ], [t])

  const adminLinks = useMemo<DashboardNavLink[]>(() => [
    { to: '/dashboard/admin', label: t('nav.admin.overview'), icon: LayoutDashboard },
    { to: '/dashboard/admin/applications', label: t('nav.admin.applications'), icon: ClipboardCheck },
    { to: '/dashboard/admin/profiles', label: t('nav.admin.profiles'), icon: Users },
    { to: '/dashboard/admin/enrollments', label: t('nav.admin.enrollments'), icon: BookOpen },
    { to: '/dashboard/admin/batches', label: t('nav.admin.allBatches'), icon: Layers3 },
    { to: '/dashboard/admin/batches/create', label: t('nav.admin.createBatch'), icon: PlusCircle },
  ], [t])

  return (
    <Suspense fallback={<PageFallback />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:id" element={<CourseDetailsPage />} />
        <Route path="/batches/:id" element={<BatchDetailsPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/community/:id" element={<PublicProfilePage />} />
        <Route path="/students" element={<Navigate to="/community" replace />} />
        <Route path="/students/:id" element={<PublicProfilePage />} />
        <Route path="/instructors" element={<Navigate to="/community" replace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/confirm-email" element={<ConfirmEmailPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />
      </Route>

      <Route element={<ProtectedRoute roles={['Student']} />}>
        <Route path="/dashboard/student" element={<DashboardLayout title={t('nav.studentDashboard')} links={studentLinks} />}>
          <Route index element={<StudentOverviewPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
          <Route path="wishlist" element={<StudentWishlistPage />} />
          <Route path="courses" element={<StudentLearningPage />} />
          <Route path="courses/:id" element={<StudentCourseLearningPage />} />
          <Route path="apply" element={<StudentApplyInstructorPage />} />
          <Route path="*" element={<Navigate to="/dashboard/student" replace />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['Instructor']} />}>
        <Route path="/dashboard/instructor" element={<DashboardLayout title={t('nav.instructorDashboard')} links={instructorLinks} />}>
          <Route index element={<InstructorOverviewPage />} />
          <Route path="profile" element={<StudentProfilePage roleLabel="Instructor" />} />
          <Route path="my-courses" element={<InstructorMyCoursesPage />} />
          <Route path="my-batches" element={<InstructorMyBatchesPage />} />
          <Route path="learning" element={<StudentLearningPage basePath="/dashboard/instructor/learning" />} />
          <Route path="learning/:id" element={<StudentCourseLearningPage backTo="/dashboard/instructor/learning" />} />
          <Route path="wishlist" element={<StudentWishlistPage />} />
          <Route path="courses" element={<InstructorCoursesPage />} />
          <Route path="courses/:id" element={<InstructorCourseManagePage />} />
          <Route path="*" element={<Navigate to="/dashboard/instructor" replace />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['Admin']} />}>
        <Route path="/dashboard/admin" element={<DashboardLayout title={t('nav.adminDashboard')} links={adminLinks} />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route path="profiles" element={<AdminProfilesPage />} />
          <Route path="enrollments" element={<AdminEnrollmentsPage />} />
          <Route path="batches" element={<AdminBatchesPage mode="list" />} />
          <Route path="batches/create" element={<AdminBatchesPage mode="create" />} />
          <Route path="batches/:id" element={<AdminBatchManagePage />} />
          <Route path="*" element={<Navigate to="/dashboard/admin" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </Suspense>
  )
}
