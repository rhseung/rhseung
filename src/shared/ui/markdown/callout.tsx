import type { ReactNode } from 'react';
import { css, cva } from 'styled-system/css';
import InfoIcon from '~icons/keyline-icons/info';
import LightbulbIcon from '~icons/keyline-icons/lightbulb';
import MegaphoneIcon from '~icons/keyline-icons/megaphone';
import OctagonAlertIcon from '~icons/keyline-icons/octagon-alert';
import TriangleAlertIcon from '~icons/keyline-icons/triangle-alert';
import { m } from '@/shared/i18n';
import type { CalloutProps } from './elements';

export const calloutLooks = {
  caution: { hue: 'red', icon: OctagonAlertIcon, title: m.md_callout_caution },
  important: { hue: 'violet', icon: MegaphoneIcon, title: m.md_callout_important },
  note: { hue: 'blue', icon: InfoIcon, title: m.md_callout_note },
  tip: { hue: 'green', icon: LightbulbIcon, title: m.md_callout_tip },
  warning: { hue: 'orange', icon: TriangleAlertIcon, title: m.md_callout_warning },
} as const;

const callout = cva({
  base: {
    '& :is(p, ul, ol)': { marginBlock: 'none' },
    '& :is(p + p, p + ul, p + ol, ul + p, ol + p)': { marginBlockStart: 'sm' },
    borderRadius: 'lg',
    columnGap: 'stack',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    paddingBlock: 'stack',
    paddingInline: 'md',
    textStyle: 'prose.body',
  },
  variants: {
    tone: {
      caution: { bg: 'bg.red.soft', color: 'text.on.red.soft' },
      important: { bg: 'bg.violet.soft', color: 'text.on.violet.soft' },
      note: { bg: 'bg.blue.soft', color: 'text.on.blue.soft' },
      tip: { bg: 'bg.green.soft', color: 'text.on.green.soft' },
      warning: { bg: 'bg.orange.soft', color: 'text.on.orange.soft' },
    },
  },
});

export const calloutIcon = css({ height: 'callout.icon', strokeWidth: 'stroke', width: 'icon' });
const body = css({ display: 'flex', flexDirection: 'column', minWidth: 'zero' });
export const calloutHeading = css({
  '& + *': { marginBlockStart: 'segment.gap' },
  fontWeight: 'semibold',
});

export function Callout({
  children,
  heading: customHeading,
  marker,
  title,
  tone,
}: CalloutProps & { heading?: ReactNode; marker?: ReactNode }) {
  const { icon: Icon, title: fallback } = calloutLooks[tone];
  return (
    <aside className={callout({ tone })} role={tone === 'caution' ? 'alert' : 'note'}>
      {marker ?? <Icon aria-hidden className={calloutIcon} />}
      <div className={body}>
        {customHeading ?? <b className={calloutHeading}>{title ?? fallback()}</b>}
        {children}
      </div>
    </aside>
  );
}
