export type ApplicationStauts = 'Pending' | 'Approved' | 'Rejected'
export type WorkPreference = 'Remote' | 'Onsite'
export type BatchStatus = 'Available' | 'OnGoing' | 'NotAvailable'
export type EnrollmentStatus = 'Active' | 'Pending' | 'Cancelled' | 'Suspended'
export type DaysOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
export type CourseType = 'Online' | 'Offline'
export type OnlineCourseStatus = 'Available' | 'NotAvailable'
export type OrderStatus = 'PendingPayment' | 'Paid' | 'Cancelled' | 'Refunded'
export type PaymentMethod = 'Card' | 'Wallet' | 'Fawry'

export interface CourseCategoryResponse { id: number; name: string }
export interface JobRoleResponse { id: number; name: string }
export interface InstructorResponse { id: string; name: string }

export interface LessonResponse {
  id: number
  title: string
  description: string
  durationInSeconds: number
  sectionId: number
}

export interface SectionResponse {
  id: number
  title: string
  isBonus: boolean
  courseId: number
  lessons: LessonResponse[]
}

export interface OnlineCourseResponse {
  id: number
  title: string
  description: string
  thumbnail: string
  onlineCoursePrice: number
  onlineCourseStatus: OnlineCourseStatus
  courseCategoryId: number
  instructorId: string
  createdAt: string
  updatedAt?: string | null
  sections: SectionResponse[]
}

export interface BatchScheduleResponse {
  id: number
  day: DaysOfWeek
  startTime: string
  endTime: string
  batchId: number
}

export interface BatchResponse {
  id: number
  courseTitle: string
  description: string
  thumbnail: string
  round: number
  startDate: string
  endDate: string
  locationName: string
  googleMapsURL?: string | null
  price: number
  batchStatus: BatchStatus
  capacity: number
  maxCapacity: number
  courseCategoryId: number
  instructorId: string
  batchSchedules: BatchScheduleResponse[]
}

export interface OnlineOrderResponse {
  id: number
  currency: string
  amount: number
  orderDate: string
  orderStatus: OrderStatus
  courseId: number
  studentId: string
}

export interface BatchOrderResponse {
  id: number
  currency: string
  amount: number
  orderDate: string
  orderStatus: OrderStatus
  batchId: number
  studentId: string
}

export interface OnlineEnrollmentResponse {
  id: number
  createdAt: string
  enrollmentStatus: EnrollmentStatus
  courseId: number
  studentId: string
}

export interface BatchEnrollmentResponse {
  id: number
  createdAt: string
  enrollmentStatus: EnrollmentStatus
  batchId: number
  studentId: string
}

export interface InitiatePaymentDTO {
  orderId: number
  paymentMethod: PaymentMethod
}

export interface InitiatePaymentResponse {
  paymentId: number
  paymentAttemptId: number
  checkoutUrl: string
}

export interface CourseReviewResponse {
  id: number
  studentUserName: string
  onlineCourseTitle: string
  comment?: string | null
  rating: number
  createdAt?: string | null
  updatedAt?: string | null
}

export interface CourseReviewDTO {
  onlineCourseId: number
  comment?: string | null
  rating: number
}

export interface UpdateCourseReviewDTO {
  reviewId: number
  comment?: string | null
  rating: number
}

export interface StudentProfileResponse {
  id: number
  userName: string
  email: string
  phoneNumber: string
  headline?: string | null
  profilePicture?: string | null
  dateOfBirth?: string | null
  city?: string | null
  bio?: string | null
  linkedInUrl?: string | null
  twitterUrl?: string | null
  facebookUrl?: string | null
  instagramUrl?: string | null
  role: string
}

export interface FavCourse {
  courseId: number
  title: string
  description: string
  thumbnail: string
  price: number
  courseType: CourseType
  courseCategory: string
}

export interface Wishlist {
  id: string
  favCourses: FavCourse[]
}

export interface FavCourseDTO {
  wishlistId: string
  favCourseId: number
  courseType: CourseType
}

export interface ApplicationResponse {
  id: number
  instructorId: string
  resumeURL: string
  workPreference: WorkPreference
  applicationStauts: ApplicationStauts
  createdAt: string
  jobRole: string
}

export interface DashboardSharedInfo {
  id: string
  userName: string
  email: string
}

export interface AdminDashboard extends DashboardSharedInfo {
  totalPendingApplication: number
  totalStudents: number
  totalInstructors: number
  totalOnlineEnrollment: number
  totalBatchEnrollment: number
}

export interface StudentDashboard extends DashboardSharedInfo {
  totalOnlineEnrollment: number
  totalBatchEnrollment: number
  myCourses: OnlineCourseResponse[]
  myBatches: BatchResponse[]
}

export interface InstructorDashboard extends DashboardSharedInfo {
  totalCourses: number
  totalBatches: number
  totalOnlineEnrollment: number
  totalBatchEnrollment: number
  myCourses: OnlineCourseResponse[]
  myBatches: BatchResponse[]
}

export interface StudentCourseProgressResponse {
  totalLessons: number
  totalLessonCompleted: number
  lastLessonId?: number | null
}

export interface StudentLessonProgressResponse {
  lessonId: number
  isCompleted: boolean
  lastPositionInSeconds: number
}

export interface AutoStudentLessonProgressDTO {
  lessonId: number
  currentTimeInSeconds: number
}

export interface MarkStudentLessonProgressDTO {
  lessonId: number
  isCompleted: boolean
}
