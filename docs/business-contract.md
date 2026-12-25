# RAFIQ Frontend — Business & API Contract (from provided backend contracts)

This document summarizes the RAFIQ business domain and backend contract as provided (Swagger / controllers / DTOs) and as integrated by this frontend.  
**Source of truth:** backend contracts. Frontend does **not** invent endpoints, fields, routes, or methods.

## 1) Product / Business Overview

RAFIQ is a multi-role learning platform with:
- **Public catalog**: browse online courses, offline batches, categories, instructors, and course reviews.
- **Student**: register/login, manage profile, save courses to wishlist, apply to become instructor, order/pay for courses/batches, view enrolled learning (dashboard).
- **Instructor**: instructor dashboard, profile (same data as student), create online course content (course -> sections -> lessons), view own courses/batches/enrollment totals.
- **Admin**: dashboard stats, review instructor applications (approve/reject + view resume), view profiles, view enrollments, create batches/schedules.

## 2) Roles & Authentication

### Roles
- `Student`
- `Instructor`
- `Admin`

A user can have multiple roles (e.g. Student + Instructor).

### Auth model
- **Access token only** (JWT). No refresh token flow.
- Frontend stores token in `localStorage` (`rafiq_token`) and attaches `Authorization: Bearer <token>`.
- JWT claims used by UI (role-aware routing only; not security):
  - `.../nameidentifier` (user id)
  - `.../name`
  - `.../emailaddress`
  - `.../mobilephone`
  - `.../role` (can be multiple)
- On `401`, frontend clears token and emits `rafiq:unauthorized`.

### Auth endpoints (used)
- `POST /Account/register` (JSON: `userName`, `phoneNumber`, `email`, `password`, `confirmPassword`) — register. `userName` must be alphanumeric (no spaces/symbols).
- `POST /Account/login` — login, returns token/user info
- `GET /Account/confirm-email?UserId=&Token=` — confirm email
- `POST /Account/resend-confirmation-email?email=` — resend confirmation
- `POST /Account/forgot-password?email=` — forgot password
- `POST /Account/reset-password` (JSON: `userId`, `token`, `newPassword`) — reset password
- `GET /Account/email-exists?email=`
- `GET /Account/phoneNumber-exists?phoneNumber=`

## 3) Main Domain Models (frontend DTO mapping)

### Common / Enums
- `ApplicationStauts`: `Pending | Approved | Rejected` (backend spelling kept)
- `WorkPreference`: `Remote | Onsite`
- `BatchStatus`: `Available | OnGoing | NotAvailable`
- `EnrollmentStatus`: `Active | Pending | Cancelled | Suspended`
- `DaysOfWeek`: `Monday..Sunday`
- `CourseType`: `Online | Offline`
- `OnlineCourseStatus`: `Available | NotAvailable`
- `OrderStatus`: `PendingPayment | Paid | Cancelled | Refunded`
- `PaymentMethod`: `Card | Wallet | Fawry`

### Catalog
- `CourseCategoryResponse`: `{ id, name }`
- `JobRoleResponse`: `{ id, name }`
- `InstructorResponse`: `{ id, name }`

### Online course
- `OnlineCourseResponse`: id, title, description, thumbnail, onlineCoursePrice, onlineCourseStatus, courseCategoryId, instructorId, createdAt, updatedAt?, sections[]
- `SectionResponse`: id, title, isBonus, courseId, lessons[]
- `LessonResponse`: id, title, description, durationInSeconds, sectionId

### Batch (offline)
- `BatchResponse`: id, courseTitle, description, thumbnail, round, startDate, endDate, locationName, googleMapsURL?, price, batchStatus, capacity, maxCapacity, courseCategoryId, instructorId, batchSchedules[]
- `BatchScheduleResponse`: id, day, startTime, endTime, batchId

### Orders / Payments / Enrollments
- `OnlineOrderResponse`: id, currency, amount, orderDate, orderStatus, courseId, studentId
- `BatchOrderResponse`: id, currency, amount, orderDate, orderStatus, batchId, studentId
- `OnlineEnrollmentResponse`: id, createdAt, enrollmentStatus, courseId, studentId
- `BatchEnrollmentResponse`: id, createdAt, enrollmentStatus, batchId, studentId
- `InitiatePaymentDTO`: `{ orderId, paymentMethod }`
- `InitiatePaymentResponse`: `{ paymentId, paymentAttemptId, checkoutUrl }`

### Reviews
- `CourseReviewResponse`: id, studentUserName, onlineCourseTitle, comment?, rating, createdAt?, updatedAt?
- `CourseReviewDTO`: `{ onlineCourseId, comment?, rating }`
- `UpdateCourseReviewDTO`: `{ reviewId, comment?, rating }`

### Profile / Wishlist / Application
- `StudentProfileResponse` (profile data used for student/instructor profile UI): id, userName, email, phoneNumber, headline?, profilePicture?, dateOfBirth?, city?, bio?, linkedInUrl?, twitterUrl?, facebookUrl?, instagramUrl?, role
- `FavCourse`: courseId, title, description, thumbnail, price, courseType, courseCategory
- `Wishlist`: id, favCourses[]
- `FavCourseDTO`: wishlistId, favCourseId, courseType
- `ApplicationResponse`: id, instructorId, resumeURL, workPreference, applicationStauts, createdAt, jobRole

### Dashboards
- `DashboardUser/SharedInfo`: `{ id, userName, email }`
- `AdminDashboard : SharedInfo`: totalPendingApplication, totalStudents, totalInstructors, totalOnlineEnrollment, totalBatchEnrollment
- `StudentDashboard : SharedInfo`: totalOnlineEnrollment, totalBatchEnrollment, myCourses: OnlineCourseResponse[], myBatches: BatchResponse[]
- `InstructorDashboard : SharedInfo`: totalCourses, totalBatches, totalOnlineEnrollment, totalBatchEnrollment, myCourses: OnlineCourseResponse[], myBatches: BatchResponse[] (per live API response)

## 4) API Endpoints (integrated)

Base URL: `${VITE_API_BASE_URL}/api/v1` (frontend default/local env).  
For ngrok testing, frontend also sends `ngrok-skip-browser-warning: true`.

### Dashboard
- `GET /Dashboard/admin` (Admin) -> `AdminDashboard`
- `GET /Dashboard/student` (Student) -> `StudentDashboard`
- `GET /Dashboard/instructor` (Instructor) -> `InstructorDashboard`

### Categories / Job Roles
- `GET /CourseCategory/categories` -> `CourseCategoryResponse[]`
- `GET /JobRole/jobRoles` -> `JobRoleResponse[]`

### Online Courses / Reviews / Orders
- `GET /OnlineCourse/courses?pageIndex=&pageSize=&...` -> paginated `OnlineCourseResponse`
- `GET /OnlineCourse/{id}` -> `OnlineCourseResponse`
- `GET /OnlineCourse/{onlineCourseId}/course-reviews` -> `CourseReviewResponse[]`
- `POST /OnlineCourse/{courseId}/online-order` (auth student flow) -> `OnlineOrderResponse`
- `POST /OnlineCourse/course-review` -> `CourseReviewResponse`
- `PUT /OnlineCourse/course-review` -> `CourseReviewResponse`
- `DELETE /OnlineCourse/course-review/{reviewId}` -> string

### Instructor Course Builder (auth instructor)
- `POST /OnlineCourse/course` (multipart FormData)
  - fields: `Title`, `Description`, `OnlineCoursePrice`, `CourseCategoryId`, `Thumbnail`
- `POST /OnlineCourse/section` (JSON)
  - body: `{ title, isBonus, courseId }`
- `POST /OnlineCourse/lesson` (multipart FormData)
  - fields: `Title`, `Description`, `SectionId`, `Video`

### Lesson Video & Progress
- `GET /OnlineCourse/lessons/{lessonId}/video` -> video URL (Azure Blob SAS)
- `GET /OnlineCourse/{courseId}/student-course-progress` -> course progress
- `GET /OnlineCourse/lessons/{lessonId}/student-lesson-progress` -> lesson progress
- `POST /OnlineCourse/lessons/student-lesson-progress` (JSON: `{ lessonId, currentTimeInSeconds }`)
- `POST /OnlineCourse/lessons/mark-isCompleted-lesson` (JSON: `{ lessonId, isCompleted }`)
- `GET /OnlineCourse/online-enrollments` (admin, paged) -> paginated `OnlineEnrollmentResponse`

### Batches (offline) / Schedules / Orders
- `GET /Batch/batches?pageIndex=&pageSize=&...` -> paginated `BatchResponse`
- `GET /Batch/{id}` -> `BatchResponse`
- `POST /Batch/{batchId}/batch-order` (auth student flow) -> `BatchOrderResponse`
- `POST /Batch/batch` (Admin, query params + multipart `ThumbnailSnapshot`)
  - query: `CourseTitle`, `Description`, `Round`, `StartDate`, `EndDate`, `LocationSnapShot.LocationName`, `LocationSnapShot.GoogleMapsURL?`, `Price`, `BatchStatus`, `MaxCapacity`, `CourseCategoryId`, `InstructorId`
  - form: `ThumbnailSnapshot`
- `POST /Batch/batch-schedule` (Admin, FormData)
  - fields: `Day`, `StartTime`, `EndTime`, `BatchId`

### Payment
- `POST /Payment/initiate` -> `InitiatePaymentResponse` (`checkoutUrl` used for redirect)

### Wishlist (student)
- `GET /Wishlist/{id}` -> `Wishlist`
- `POST /Wishlist/add-fav-course` (JSON: `wishlistId`, `favCourseId`, `courseType`)
- `DELETE /Wishlist/remove-fav-course` (JSON: `wishlistId`, `favCourseId`, `courseType`)

### Profile
- `GET /Profile/all-instructors` -> `InstructorResponse[]`
- `GET /Profile/my-profile` -> profile (same data shape; accessible to student/instructor as per backend update)
- `GET /Profile/{id}` -> profile
- `GET /Profile/profiles` (paged/filter) -> paginated profile list
- `POST /Profile/update-profile` (multipart FormData) -> updated profile
  - fields: `Headline?`, `City?`, `Bio?`, `DateOfBirth?`, `LinkedInUrl?`, `TwitterUrl?`, `FacebookUrl?`, `InstagramUrl?`, `ProfilePicture?`

### Instructor Application
- `POST /InstructorApplication/apply` (student, multipart FormData: `Resume`, `WorkPreference`, `JobRoleId`)
- `GET /InstructorApplication/applications` (admin) -> `ApplicationResponse[]`
- `GET /InstructorApplication/{id}` (admin) -> `ApplicationResponse`
- `POST /InstructorApplication/acceptance` (admin, FormData: `Id`, `ApplicationStauts`)
- `GET /InstructorApplication/{applicationId}/resume` (admin) -> resume blob
- `GET /InstructorApplication/my-application` (instructor) -> `ApplicationResponse`
- `GET /InstructorApplication/resume/my-resume` (instructor) -> resume blob

### Admin Enrollments
- `GET /OnlineCourse/online-enrollments` (paged/filter) -> paginated `OnlineEnrollmentResponse`
- `GET /Batch/batch-enrollments` (paged/filter) -> paginated `BatchEnrollmentResponse`

## 5) Key User Flows

### Student
1. Register -> confirm email -> login.
2. Browse courses/batches -> open details.
3. Save to wishlist / remove from wishlist.
4. Order online course or batch -> initiate payment -> redirect to `checkoutUrl`.
5. View dashboard (`/Dashboard/student`) for totals + `MyCourses`/`MyBatches`.
6. Manage profile via `/Profile/my-profile` + `/Profile/update-profile`.
7. Apply to become instructor (uploads resume PDF).

### Instructor
1. Login (must have Instructor role; account may also have Student role).
2. View dashboard (`/Dashboard/instructor`) for totals + own courses/batches.
3. Manage profile using same profile endpoints/data as student.
4. Create course (course only) -> select course -> add section -> select section -> add lesson.
5. Owner instructor should not enroll/review own course/batch in UI.

### Admin
1. Login as Admin.
2. View admin dashboard stats.
3. Review instructor applications and approve/reject (with resume preview/download).
4. View profiles and enrollments.
5. Create batches and batch schedules.

## 6) Frontend Integration Notes / Known Backend Quirks

- `ApplicationStauts` spelling is kept as-is (backend contract).
- Some POST endpoints return string messages (not JSON objects).
- List endpoints may return `404` for empty/not-found in some cases; frontend treats 404 as empty state in catalog/list UIs where appropriate.
- `wishlistId` is treated as the JWT user id (per backend contract).
- Batch create contract used by frontend matches Swagger: query params + multipart `ThumbnailSnapshot` + `LocationSnapShot.*` query fields.
- Course/section/lesson creation uses real backend contracts; frontend now selects IDs from UI context (no manual ID typing).
- Access token only; no fake refresh/logout backend calls.

## 7) Known Runtime Issues Observed During Integration

- Lesson upload on hosted ngrok API returned `400 {"statusCode":400,"message":"Lesson creation failed."}` for a valid-looking multipart payload (backend-side issue to verify).
- Batch creation on hosted ngrok API returned `500` EF Core DbContext concurrency error in `BatchService.AddBatchAsync` / `BatchController.AddBatch` (backend-side issue).
- Some seeded thumbnails were stored as `localhost` URLs by backend, so they may not resolve through ngrok.

## 8) Frontend Locations (for maintainers)

- API client/env: `src/services/api-client.ts`, `src/lib/config.ts`, `.env`
- Auth: `src/features/auth/*`, `src/services/auth.service.ts`
- Domain types: `src/types/domain.ts`, `src/types/api.ts`
- Services: `src/services/*.ts`
- Public pages: `src/pages/public/*`
- Dashboards: `src/pages/dashboard/*`
- Router: `src/app/router.tsx`
