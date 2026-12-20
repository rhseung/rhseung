import type { Tally, YearTally } from '../github/types';

export interface ActivitySummary extends Tally {
  since: number | null;
}

const isActive = (tally: Tally) => Object.values(tally).some((count) => count > 0);

export function sumActivity(years: YearTally[]): ActivitySummary {
  const sum = (key: keyof Tally) => years.reduce((total, year) => total + year[key], 0);
  const active = years.flatMap(({ year, ...tally }) => (isActive(tally) ? [year] : []));
  return {
    commits: sum('commits'),
    issues: sum('issues'),
    pullRequests: sum('pullRequests'),
    reviews: sum('reviews'),
    since: active.length > 0 ? Math.min(...active) : null,
  };
}
