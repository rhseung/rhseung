import type { JSONContent } from '@tiptap/core';
import { customType, integer, text } from 'drizzle-orm/sqlite-core';
import { Temporal } from '../lib/temporal';

export interface YearMonth {
  month?: number;
  year: number;
}

export interface Localized<T> {
  en: T;
  ko: T;
}

export function formatYearMonth({ month, year }: YearMonth) {
  return month === undefined ? String(year) : `${year}-${String(month).padStart(2, '0')}`;
}

export function parseYearMonth(value: string): YearMonth {
  const [year, month] = value.split('-').map(Number);
  if (year === undefined || Number.isNaN(year)) {
    throw new Error(`not a year or year-month: ${value}`);
  }
  return month === undefined ? { year } : { month, year };
}

export const yearMonth = customType<{ data: YearMonth; driverData: string }>({
  dataType: () => 'text',
  fromDriver: parseYearMonth,
  toDriver: formatYearMonth,
});

export const instant = customType<{ data: Temporal.Instant; driverData: bigint | number }>({
  dataType: () => 'integer',
  fromDriver: (value) => Temporal.Instant.fromEpochMilliseconds(Number(value)),
  toDriver: (value) => value.epochMilliseconds,
});

export function json<T>() {
  return text({ mode: 'json' }).$type<T>();
}

export function wip() {
  return integer({ mode: 'boolean' }).notNull().default(true);
}

export function timestamps() {
  return {
    createdAt: instant()
      .notNull()
      .$defaultFn(() => Temporal.Now.instant()),
    updatedAt: instant()
      .notNull()
      .$defaultFn(() => Temporal.Now.instant())
      .$onUpdateFn(() => Temporal.Now.instant()),
  };
}

export function document() {
  return json<JSONContent>();
}

export const emptyDocument: JSONContent = { content: [{ type: 'paragraph' }], type: 'doc' };

export { integer, text };
