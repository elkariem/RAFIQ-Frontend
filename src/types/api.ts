export interface ApiResponse {
  statusCode: number
  message?: string | null
}

export interface ApiValidationResponse extends ApiResponse {
  errors: string[]
}

export interface ApiExceptionResponse extends ApiResponse {
  details?: string | null
}

export interface PaginationResponse<T> {
  pageIndex: number
  pageSize: number
  count: number
  data: T[]
}

export interface CourseSpecParams {
  pageSize?: number
  pageIndex?: number
  sort?: string
  courseCategoryId?: number
  search?: string
}

export interface BatchEnrollmentSpecParams {
  pageSize?: number
  pageIndex?: number
  sort?: string
  batchId?: number
}

export interface OnlineEnrollmentSpecParams {
  pageSize?: number
  pageIndex?: number
  sort?: string
  onlineCourseId?: number
}

export interface ProfileSpecParams {
  pageSize?: number
  pageIndex?: number
  sort?: string
  role?: string
  search?: string
}
