import { api } from './api-client'
import type { ApplicationResponse } from '@/types/domain'

export const instructorService = {
  apply: (form: FormData) => api.post<string>('/InstructorApplication/apply', form).then((r) => r.data),
  getMyApplication: () => api.get<ApplicationResponse>('/InstructorApplication/my-application').then((r) => r.data),
  getMyResumeBlob: () => api.get<Blob>('/InstructorApplication/resume/my-resume', { responseType: 'blob' }).then((r) => r.data),
}
