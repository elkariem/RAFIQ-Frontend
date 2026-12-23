import { api } from './api-client'
import type { PaginationResponse, ProfileSpecParams } from '@/types/api'
import type { InstructorResponse, StudentProfileResponse } from '@/types/domain'

export const profileService = {
  getInstructors: () => api.get<InstructorResponse[]>('/Profile/all-instructors').then((r) => r.data),
  getMyProfile: () => api.get<StudentProfileResponse>('/Profile/my-profile').then((r) => r.data),
  getProfile: (id: number) => api.get<StudentProfileResponse>(`/Profile/${id}`).then((r) => r.data),
  getProfiles: (params: ProfileSpecParams) => api.get<PaginationResponse<StudentProfileResponse>>('/Profile/profiles', { params }).then((r) => r.data),
  updateMyProfile: (form: FormData) => api.post<StudentProfileResponse>('/Profile/update-profile', form).then((r) => r.data),
}
