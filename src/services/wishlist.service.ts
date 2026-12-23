import { api } from './api-client'
import type { FavCourse, FavCourseDTO, Wishlist } from '@/types/domain'

export const wishlistService = {
  get: (id: string) => api.get<Wishlist>(`/Wishlist/${id}`).then((r) => r.data),
  add: (data: FavCourseDTO) => api.post<FavCourse>('/Wishlist/add-fav-course', data).then((r) => r.data),
  remove: (data: FavCourseDTO) => api.delete<string>('/Wishlist/remove-fav-course', { data }).then((r) => r.data),
}
