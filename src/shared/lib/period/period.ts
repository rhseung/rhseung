import type { YearMonth } from '@/shared/db';
import { Temporal } from '@/shared/lib/temporal';
import { siteTimeZone } from './day';

export function thisMonth(): YearMonth {
  const { month, year } = Temporal.Now.plainDateISO(siteTimeZone);
  return { month, year };
}

export function isOngoing(end: YearMonth | null | undefined, now: YearMonth = thisMonth()) {
  if (!end) {
    return true;
  }
  return end.year === now.year ? (end.month ?? 12) > (now.month ?? 12) : end.year > now.year;
}

export function yearMonthLabel({ month, year }: YearMonth) {
  return month === undefined ? String(year) : `${year}.${String(month).padStart(2, '0')}`;
}

export function periodLabel(
  start: YearMonth,
  end: YearMonth | null | undefined,
  {
    now = thisMonth(),
    ongoing,
    planned,
    present,
  }: { now?: YearMonth; ongoing: boolean; planned?: string; present: string },
) {
  const from = yearMonthLabel(start);
  if (end) {
    const to = yearMonthLabel(end);
    const range = to === from ? from : `${from} - ${to}`;
    return planned && isOngoing(end, now) ? `${range} ${planned}` : range;
  }
  return ongoing ? `${from} - ${present}` : from;
}
