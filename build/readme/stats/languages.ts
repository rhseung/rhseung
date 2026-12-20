import type { LanguageSize } from '../github/types';

export interface LanguageShare {
  color: string | null;
  name: string;
  share: number;
}

export interface LanguageSummary {
  repositories: number;
  shares: LanguageShare[];
}

export const other = 'Other';

export function voteByRepository(repositories: LanguageSize[][]): LanguageSummary {
  const votes = new Map<string, LanguageShare>();
  let counted = 0;
  for (const languages of repositories) {
    const total = languages.reduce((sum, { bytes }) => sum + bytes, 0);
    if (total === 0) {
      continue;
    }
    counted += 1;
    for (const { bytes, color, name } of languages) {
      const vote = votes.get(name) ?? { color, name, share: 0 };
      vote.share += bytes / total;
      votes.set(name, vote);
    }
  }
  const shares = [...votes.values()]
    .map((vote) => ({ ...vote, share: vote.share / counted }))
    .toSorted((a, b) => b.share - a.share);
  return { repositories: counted, shares };
}

export function keepLeading(
  shares: LanguageShare[],
  { limit, minimum }: { limit: number; minimum: number },
): LanguageShare[] {
  const leading = shares.filter((language, index) => index < limit && language.share >= minimum);
  const rest = 1 - leading.reduce((sum, { share }) => sum + share, 0);
  return rest >= 0.001 ? [...leading, { color: null, name: other, share: rest }] : leading;
}
