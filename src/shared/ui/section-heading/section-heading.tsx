import { css } from 'styled-system/css';
import type { SectionDefinition } from '@/shared/config/registries/section';

const heading = css({
  alignItems: 'center',
  color: 'text.neutral.strong',
  display: 'flex',
  gap: 'heading',
  textStyle: 'headline.h2',
  width: 'fit',
});

const muted = css({ color: 'text.neutral.subtle', fontVariantNumeric: 'tabular-nums' });

const icon = css({
  color: 'text.scheme',
  flex: 'none',
  height: 'icon.heading',
  width: 'icon.heading',
});

export function SectionHeading({ count, section }: { count?: number; section: SectionDefinition }) {
  return (
    <h1 className={heading}>
      <section.icon aria-hidden className={icon} />
      {section.label()}
      {count === undefined ? null : <span className={muted}>{count}</span>}
    </h1>
  );
}
