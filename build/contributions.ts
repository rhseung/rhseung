import type { Contribution } from '../src/shared/db/content-types';

const upstream = 'https://github-contributions-api.jogruber.de/v4/rhseung?y=last';
const levels = [0, 1, 2, 3, 4] as const;

function isLevel(value: unknown): value is Contribution['level'] {
  return levels.some((level) => level === value);
}

export function parseContributions(body: unknown): Contribution[] {
  if (typeof body !== 'object' || body === null || !('contributions' in body)) {
    throw new Error('contributions: unexpected response');
  }
  const { contributions } = body;
  if (!Array.isArray(contributions)) {
    throw new Error('contributions: unexpected response');
  }
  return contributions.flatMap((day: unknown) => {
    if (
      typeof day === 'object' &&
      day !== null &&
      'date' in day &&
      'count' in day &&
      'level' in day &&
      typeof day.date === 'string' &&
      typeof day.count === 'number' &&
      isLevel(day.level)
    ) {
      return [{ count: day.count, date: day.date, level: day.level }];
    }
    return [];
  });
}

let cached: Promise<Contribution[]> | undefined;

export function fetchContributions(warn: (message: string) => void) {
  cached ??= fetch(upstream, { signal: AbortSignal.timeout(10_000) })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`contributions: ${String(response.status)}`);
      }
      return parseContributions(await response.json());
    })
    .catch((error: unknown) => {
      warn(`${String(error)}; building with an empty contribution graph`);
      return [];
    });
  return cached;
}
