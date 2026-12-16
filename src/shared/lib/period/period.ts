import type { YearMonth } from '@/shared/db';

export function yearMonthLabel({ month, year }: YearMonth) {
  return month === undefined ? String(year) : `${year}.${String(month).padStart(2, '0')}`;
}

export function periodLabel(
  start: YearMonth,
  end: YearMonth | null | undefined,
  { ongoing, present }: { ongoing: boolean; present: string },
) {
  const from = yearMonthLabel(start);
  if (end) {
    const to = yearMonthLabel(end);
    return to === from ? from : `${from} - ${to}`;
  }
  return ongoing ? `${from} - ${present}` : from;
}
