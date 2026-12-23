import { m } from '@/shared/i18n';
import type { CreateTarget } from './create-target';
import type { AdminKindId } from './kinds';
import type { CareerType } from './record';
import { careerTypes } from './record';
import type { AdminRow } from './rows';

export interface RowGroup {
  id: string;
  label: string;
  rows: AdminRow[];
  target?: CreateTarget;
}

const careerLabels: Record<CareerType, () => string> = {
  awards: m.career_awards,
  education: m.career_education,
  experience: m.career_experience,
};

function byCareerType(rows: AdminRow[]): RowGroup[] {
  return careerTypes.map((type) => ({
    id: type,
    label: careerLabels[type](),
    rows: rows.filter((row) => row.type === type),
    target: { kind: 'career', type },
  }));
}

function byYear(rows: AdminRow[]): RowGroup[] {
  const years = [...new Set(rows.map((row) => row.year))].toSorted((a, b) => b - a);
  return years.map((year) => ({
    id: String(year),
    label: String(year),
    rows: rows.filter((row) => row.year === year),
  }));
}

export function groupRows(kind: AdminKindId, rows: AdminRow[]) {
  return kind === 'career' ? byCareerType(rows) : byYear(rows);
}
