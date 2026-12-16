import type { Temporal } from '@/shared/lib/temporal';

export const siteTimeZone = 'Asia/Seoul';

export function dayLabel(instant: Temporal.Instant) {
  const { day, month, year } = instant.toZonedDateTimeISO(siteTimeZone);
  return `${String(year)}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`;
}
