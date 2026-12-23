import { getCurrentLanguage, translate, type Language } from '@/app/language-provider'
import type {
  ApplicationStauts,
  BatchStatus,
  CourseType,
  EnrollmentStatus,
  OnlineCourseStatus,
  OrderStatus,
  PaymentMethod,
  WorkPreference,
} from '@/types/domain'

function statusLabel(v?: string | null, lang?: Language) {
  if (!v) return translate('common.dash', undefined, lang)
  const translated = translate(`status.${v}`, undefined, lang)
  return translated === `status.${v}` ? v : translated
}

export function labelBatchStatus(v?: BatchStatus | string | null, lang?: Language) {
  return statusLabel(v, lang)
}
export function labelCourseStatus(v?: OnlineCourseStatus | string | null, lang?: Language) {
  return statusLabel(v, lang)
}
export function labelApplicationStatus(v?: ApplicationStauts | string | null, lang?: Language) {
  return statusLabel(v, lang)
}
export function labelEnrollmentStatus(v?: EnrollmentStatus | string | null, lang?: Language) {
  return statusLabel(v, lang)
}
export function labelOrderStatus(v?: OrderStatus | string | null, lang?: Language) {
  return statusLabel(v, lang)
}
export function labelPaymentMethod(v?: PaymentMethod | string | null, lang?: Language) {
  if (!v) return translate('common.dash', undefined, lang)
  const key = `paymentMethod.${v}`
  const translated = translate(key, undefined, lang)
  return translated === key ? v : translated
}
export function labelWorkPreference(v?: WorkPreference | string | null, lang?: Language) {
  if (!v) return translate('common.dash', undefined, lang)
  const key = `workPreference.${v}`
  const translated = translate(key, undefined, lang)
  return translated === key ? v : translated
}
export function labelCourseType(v?: CourseType | string | null, lang?: Language) {
  if (!v) return translate('common.dash', undefined, lang)
  const key = `courseType.${v}`
  const translated = translate(key, undefined, lang)
  return translated === key ? v : translated
}
export function labelDay(v?: string | null, lang?: Language) {
  if (!v) return translate('common.dash', undefined, lang)
  const key = `days.${v}`
  const translated = translate(key, undefined, lang)
  return translated === key ? v : translated
}
export function labelRole(v?: string | null, lang: Language = getCurrentLanguage()) {
  if (!v) return translate('common.dash', undefined, lang)
  const sep = lang === 'ar' ? '، ' : ', '
  return v
    .split(/[,\s]+/)
    .filter(Boolean)
    .map((r) => {
      const key = `roles.${r}`
      const translated = translate(key, undefined, lang)
      return translated === key ? r : translated
    })
    .join(sep)
}
