import { api } from './api-client'
import type { CourseCategoryResponse, JobRoleResponse } from '@/types/domain'

export const categoryService = {
  getCategories: () => api.get<CourseCategoryResponse[]>('/CourseCategory/categories').then((r) => r.data),
  getJobRoles: () => api.get<JobRoleResponse[]>('/JobRole/jobRoles').then((r) => r.data),
}
