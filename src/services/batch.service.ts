import { api } from './api-client'
import type { CourseSpecParams, PaginationResponse } from '@/types/api'
import type { BatchOrderResponse, BatchResponse, BatchScheduleResponse } from '@/types/domain'

export type CreateBatchParams = {
  CourseTitle: string
  Description: string
  Round: number
  StartDate: string
  EndDate: string
  'LocationSnapShot.LocationName': string
  'LocationSnapShot.GoogleMapsURL'?: string
  Price: number
  BatchStatus: string
  MaxCapacity: number
  CourseCategoryId: number
  InstructorId: string
}

export const batchService = {
  getBatches: (params: CourseSpecParams) =>
    api.get<PaginationResponse<BatchResponse>>('/Batch/batches', { params }).then((r) => r.data),
  getBatch: (id: number) => api.get<BatchResponse>(`/Batch/${id}`).then((r) => r.data),
  createOrder: (batchId: number) => api.post<BatchOrderResponse>(`/Batch/${batchId}/batch-order`).then((r) => r.data),
  // Real swagger contract: query params + multipart ThumbnailSnapshot
  createBatch: (params: CreateBatchParams, thumbnail: File) => {
    const form = new FormData()
    form.append('ThumbnailSnapshot', thumbnail)
    return api.post<BatchResponse>('/Batch/batch', form, { params }).then((r) => r.data)
  },
  createSchedule: (data: { day: string; startTime: string; endTime: string; batchId: number }) => {
    const form = new FormData()
    form.append('Day', data.day)
    form.append('StartTime', data.startTime)
    form.append('EndTime', data.endTime)
    form.append('BatchId', String(data.batchId))
    return api.post<BatchScheduleResponse>('/Batch/batch-schedule', form).then((r) => r.data)
  },
}
