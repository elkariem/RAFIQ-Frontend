import { api } from './api-client'
import type { PaginationResponse, BatchEnrollmentSpecParams, OnlineEnrollmentSpecParams } from '@/types/api'
import type { AdminDashboard, ApplicationResponse, BatchEnrollmentResponse, InstructorDashboard, OnlineEnrollmentResponse, StudentDashboard } from '@/types/domain'

export const adminService = {
  getDashboard: () => api.get<AdminDashboard>('/Dashboard/admin').then((r) => r.data),
  getStudentDashboard: () => api.get<StudentDashboard>('/Dashboard/student').then((r) => r.data),
  getInstructorDashboard: () => api.get<InstructorDashboard>('/Dashboard/instructor').then((r) => r.data),
  getApplications: () => api.get<ApplicationResponse[]>('/InstructorApplication/applications').then((r) => r.data),
  getApplication: (id: number) => api.get<ApplicationResponse>(`/InstructorApplication/${id}`).then((r) => r.data),
  acceptApplication: (form: FormData) => api.post<string>('/InstructorApplication/acceptance', form).then((r) => r.data),
  getResumeBlob: (applicationId: number) => api.get<Blob>(`/InstructorApplication/${applicationId}/resume`, { responseType: 'blob' }).then((r) => r.data),
  getOnlineEnrollments: (params: OnlineEnrollmentSpecParams) => api.get<PaginationResponse<OnlineEnrollmentResponse>>('/OnlineCourse/online-enrollments', { params }).then((r) => r.data),
  getBatchEnrollments: (params: BatchEnrollmentSpecParams) => api.get<PaginationResponse<BatchEnrollmentResponse>>('/Batch/batch-enrollments', { params }).then((r) => r.data),
}
