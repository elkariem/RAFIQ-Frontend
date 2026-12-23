export interface RegisterDTO {
  userName: string
  phoneNumber: string
  email: string
  password: string
  confirmPassword: string
}

export interface RegisterResponse {
  userName: string
  email: string
}

export interface LoginDTO {
  email: string
  password: string
}

export interface LoginResponse {
  userName: string
  email: string
  phoneNumber: string
  token: string
}

export interface ConfirmEmailDTO {
  userId: string
  token: string
}

export interface ResetPasswordDTO {
  userId: string
  token: string
  newPassword: string
}

export type AppRole = 'Student' | 'Instructor' | 'Admin'

export interface AuthUser {
  id: string
  name: string
  email: string
  phoneNumber?: string
  roles: AppRole[]
}
