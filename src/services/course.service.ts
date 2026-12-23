import { api } from './api-client'
import type { CourseSpecParams, PaginationResponse } from '@/types/api'
import type {
  AutoStudentLessonProgressDTO,
  CourseReviewDTO,
  CourseReviewResponse,
  MarkStudentLessonProgressDTO,
  OnlineCourseResponse,
  OnlineOrderResponse,
  StudentCourseProgressResponse,
  StudentLessonProgressResponse,
  UpdateCourseReviewDTO,
} from '@/types/domain'

function extractVideoUrl(rawData: unknown): string {
  const raw = typeof rawData === 'string' ? rawData.trim() : String(rawData ?? '').trim()
  if (!raw) return ''

  // Handle JSON-encoded string responses like "\"https://...\""
  if (raw.startsWith('"') && raw.endsWith('"')) {
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed === 'string') return parsed.trim()
    } catch {
      return raw
    }
  }

  // Handle JSON object responses if the server wraps the string
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { data?: unknown; url?: unknown; videoUrl?: unknown }
      const candidate = parsed.data ?? parsed.url ?? parsed.videoUrl
      if (typeof candidate === 'string') return candidate.trim()
    } catch {
      return raw
    }
  }

  return raw
}

export function isValidVideoUrl(url: string): boolean {
  if (!url) return false
  if (url.startsWith('/')) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export const courseService = {
  getCourses: (params: CourseSpecParams) =>
    api.get<PaginationResponse<OnlineCourseResponse>>('/OnlineCourse/courses', { params }).then((r) => r.data),
  getCourse: (id: number) => api.get<OnlineCourseResponse>(`/OnlineCourse/${id}`).then((r) => r.data),
  getReviews: (onlineCourseId: number) => api.get<CourseReviewResponse[]>(`/OnlineCourse/${onlineCourseId}/course-reviews`).then((r) => r.data),
  createOrder: (courseId: number) => api.post<OnlineOrderResponse>(`/OnlineCourse/${courseId}/online-order`).then((r) => r.data),
  addReview: (data: CourseReviewDTO) => api.post<CourseReviewResponse>('/OnlineCourse/course-review', data).then((r) => r.data),
  updateReview: (data: UpdateCourseReviewDTO) => api.put<CourseReviewResponse>('/OnlineCourse/course-review', data).then((r) => r.data),
  deleteReview: (reviewId: number) => api.delete<string>(`/OnlineCourse/course-review/${reviewId}`).then((r) => r.data),

  getLessonVideo: async (lessonId: number): Promise<string> => {
    const res = await api.get<string>(`/OnlineCourse/lessons/${lessonId}/video`, {
      responseType: 'text',
      transformResponse: [(data) => data],
    })
    const url = extractVideoUrl(res.data)
    if (!isValidVideoUrl(url)) {
      throw new Error('INVALID_VIDEO_URL')
    }
    return url
  },

  getStudentCourseProgress: (courseId: number) =>
    api.get<StudentCourseProgressResponse>(`/OnlineCourse/${courseId}/student-course-progress`).then((r) => r.data),
  getStudentLessonProgress: (lessonId: number) =>
    api.get<StudentLessonProgressResponse>(`/OnlineCourse/lessons/${lessonId}/student-lesson-progress`).then((r) => r.data),
  autoSaveLessonProgress: (data: AutoStudentLessonProgressDTO) =>
    api.post<string>('/OnlineCourse/lessons/student-lesson-progress', data).then((r) => r.data),
  markLessonCompleted: (data: MarkStudentLessonProgressDTO) =>
    api.post<string>('/OnlineCourse/lessons/mark-isCompleted-lesson', data).then((r) => r.data),
}
