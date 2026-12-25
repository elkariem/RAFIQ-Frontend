import { api } from './api-client'
import type { ConfirmEmailDTO, LoginDTO, LoginResponse, RegisterDTO, RegisterResponse, ResetPasswordDTO } from '@/types/auth'

export const authService = {
  register: (data: RegisterDTO) => api.post<RegisterResponse>('/Account/register', data).then((r) => r.data),
  login: (data: LoginDTO) => api.post<LoginResponse>('/Account/login', data).then((r) => r.data),
  confirmEmail: (data: ConfirmEmailDTO) => api.get<string>('/Account/confirm-email', { params: data }).then((r) => r.data),
  resendConfirmationEmail: (email: string) => api.post<string>('/Account/resend-confirmation-email', null, { params: { email } }).then((r) => r.data),
  forgotPassword: (email: string) => api.post<string>('/Account/forgot-password', null, { params: { email } }).then((r) => r.data),
  resetPassword: (data: ResetPasswordDTO) => api.post<string>('/Account/reset-password', data).then((r) => r.data),
  emailExists: (email: string) => api.get<boolean>('/Account/email-exists', { params: { email } }).then((r) => r.data),
  phoneNumberExists: (phoneNumber: string) => api.get<boolean>('/Account/phoneNumber-exists', { params: { phoneNumber } }).then((r) => r.data),
}
