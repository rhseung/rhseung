import type { Temporal } from '@/shared/lib/temporal';

export const siteTimeZone = 'Asia/Seoul';

export function dayLabel(instant: Temporal.Instant) {
  const { day, month, year } = instant.toZonedDateTimeISO(siteTimeZone);
  return `${String(year)}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`;
}

export function minuteLabel(instant: Temporal.Instant) {
  const { hour, minute } = instant.toZonedDateTimeISO(siteTimeZone);
  return `${dayLabel(instant)} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
