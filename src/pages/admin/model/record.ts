import { z } from 'zod/mini';
import type { YearMonth } from '@/shared/db';
import { slugPattern } from './entry';

export const recordTables = ['research', 'positions', 'awards'] as const;
export type RecordTable = (typeof recordTables)[number];

export const careerTypes = ['experience', 'education', 'awards'] as const;
export type CareerType = (typeof careerTypes)[number];

export const recordTypes = ['research', ...careerTypes] as const;
export type RecordType = (typeof recordTypes)[number];

export function tableOfType(type: RecordType): RecordTable {
  return type === 'education' || type === 'experience' ? 'positions' : type;
}

const yearMonth = z.custom<YearMonth>(
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    'year' in value &&
    typeof value.year === 'number' &&
    (!('month' in value) || typeof value.month === 'number'),
);
const slug = z.string().check(z.regex(slugPattern));
const links = z.array(z.object({ kind: z.string(), url: z.string() }));
const filled = z.string().check(z.trim(), z.minLength(1));

const researchText = z.object({
  org: z.string(),
  role: z.string(),
  summary: z.string(),
  title: z.string(),
});
const positionText = z.object({
  achievements: z.array(z.string()),
  org: z.string(),
  role: z.string(),
  summary: z.optional(z.string()),
});
const awardText = z.object({
  issuer: z.string(),
  summary: z.optional(z.string()),
  title: z.string(),
});

export const researchInput = z.object({
  end: z.nullable(yearMonth),
  links,
  slug,
  start: yearMonth,
  text: z.object({ en: researchText, ko: z.extend(researchText, { title: filled }) }),
  wip: z.boolean(),
});

export const positionInput = z.object({
  end: z.nullable(yearMonth),
  kind: z.enum(['experience', 'education']),
  links,
  logo: z.nullable(z.string()),
  slug,
  start: yearMonth,
  text: z.object({ en: positionText, ko: z.extend(positionText, { role: filled }) }),
  wip: z.boolean(),
});

export const awardInput = z.object({
  date: yearMonth,
  slug,
  text: z.object({ en: awardText, ko: z.extend(awardText, { title: filled }) }),
  wip: z.boolean(),
});

export const recordSave = z.discriminatedUnion('table', [
  z.object({ input: researchInput, original: z.string(), table: z.literal('research') }),
  z.object({ input: positionInput, original: z.string(), table: z.literal('positions') }),
  z.object({ input: awardInput, original: z.string(), table: z.literal('awards') }),
]);

export type ResearchRecord = z.infer<typeof researchInput> & { table: 'research' };
export type PositionRecord = z.infer<typeof positionInput> & { table: 'positions' };
export type AwardRecord = z.infer<typeof awardInput> & { table: 'awards' };
export type AdminRecord = AwardRecord | PositionRecord | ResearchRecord;

export function recordTitle(record: AdminRecord, locale: 'en' | 'ko') {
  switch (record.table) {
    case 'positions': {
      return record.text[locale].role;
    }
    case 'awards':
    case 'research': {
      return record.text[locale].title;
    }
  }
}

export function recordUntitled(record: AdminRecord) {
  return recordTitle(record, 'ko').trim() === '';
}

export const recordKinds = ['research', 'career'] as const;
export type RecordKind = (typeof recordKinds)[number];

export function isRecordKind(kind: string): kind is RecordKind {
  return recordKinds.some((each) => each === kind);
}

export function recordSearch(type: string | undefined): { type?: string } {
  return type === 'awards' ? { type: 'award' } : {};
}

export function recordTableOf(kind: RecordKind, type: string | undefined): RecordTable {
  if (kind === 'research') {
    return 'research';
  }
  return type === 'award' ? 'awards' : 'positions';
}
