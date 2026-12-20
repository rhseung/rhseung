import type { ReactNode } from 'react';
import { ActivityCard, activityCardIcons } from './cards/activity/activity-card';
import { cardSize } from './cards/frame';
import { LanguageCard, languageCardIcon } from './cards/language/language-card';
import type { Profile } from './github/types';
import { drawLogo } from './logo/logo';
import { sumActivity } from './stats/activity';
import { keepLeading, voteByRepository } from './stats/languages';
import { loadIcons } from './svg/icon';
import { renderSvg } from './svg/render-svg';
import { createTypesetter } from './svg/typesetter';
import type { Colors, Scheme } from './theme/colors';
import { colors, schemes } from './theme/colors';

const cardNames = ['activity', 'languages'] as const;

export type ReadmeFile = `${(typeof cardNames)[number] | 'logo'}-${Scheme}.svg`;

const languageLimit = { limit: 5, minimum: 0.03 } as const;

export async function renderReadme(profile: Profile) {
  const [typesetter, icons] = await Promise.all([
    createTypesetter(),
    loadIcons([languageCardIcon, ...activityCardIcons]),
  ]);
  const votes = voteByRepository(profile.repositories);
  const languages = { ...votes, shares: keepLeading(votes.shares, languageLimit) };
  const activity = sumActivity(profile.contributions);
  const cards: Record<(typeof cardNames)[number], (palette: Colors) => ReactNode> = {
    activity: (palette) => <ActivityCard activity={activity} colors={palette} />,
    languages: (palette) => <LanguageCard colors={palette} summary={languages} />,
  };

  const files = await Promise.all(
    cardNames.flatMap((card) =>
      schemes.map(async (scheme) => {
        const svg = await renderSvg(cards[card](colors(scheme)), {
          ...cardSize,
          icons,
          typesetter,
        });
        return [`${card}-${scheme}.svg` as const, svg] as const;
      }),
    ),
  );
  const logos = await Promise.all(
    schemes.map(
      async (scheme) =>
        [`logo-${scheme}.svg` as const, await drawLogo(colors(scheme).strong)] as const,
    ),
  );
  return new Map<ReadmeFile, string>([...logos, ...files]);
}
