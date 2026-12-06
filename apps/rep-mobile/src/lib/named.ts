import type { Locale } from '@shared'

type Named = { nameAr: string; nameEn: string }

export function named(entity: Named, locale: Locale): string {
  return locale === 'ar' ? entity.nameAr : entity.nameEn
}

export function brandOf(
  entity: { brandAr: string; brandEn: string },
  locale: Locale,
): string {
  return locale === 'ar' ? entity.brandAr : entity.brandEn
}

/** Full product label: name + brand (e.g. مسحوق غسيل — نقاء الجبل). */
export function itemLabel(
  entity: Named & { brandAr: string; brandEn: string },
  locale: Locale,
): string {
  const brand = brandOf(entity, locale)
  return brand ? `${named(entity, locale)} — ${brand}` : named(entity, locale)
}
