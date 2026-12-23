import { api } from './api-client'
import type { InitiatePaymentDTO, InitiatePaymentResponse } from '@/types/domain'

export const paymentService = {
  initiate: (data: InitiatePaymentDTO) => api.post<InitiatePaymentResponse>('/Payment/initiate', data).then((r) => r.data),
}
