import type { LanguageSummary } from '../../stats/languages';
import type { Colors } from '../../theme/colors';
import { CardHeader } from '../card-header';
import { LanguageBar } from './language-bar';
import { LanguageLegend } from './language-legend';
import { verticalLayout } from './layout';

export const languageCardIcon = 'keyline-icons:code';

interface LanguageCardProps {
  colors: Colors;
  summary: LanguageSummary;
}

export function LanguageCard({ colors, summary: { repositories, shares } }: LanguageCardProps) {
  const { barTop, legendTop } = verticalLayout(shares.length);
  return (
    <>
      <CardHeader
        caption="by repository"
        colors={colors}
        count={repositories}
        icon={languageCardIcon}
        title="Languages"
      />
      <LanguageBar colors={colors} shares={shares} top={barTop} />
      <LanguageLegend colors={colors} shares={shares} top={legendTop} />
    </>
  );
}
