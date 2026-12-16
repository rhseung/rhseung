import { css, cva } from 'styled-system/css';
import InfoIcon from '~icons/keyline-icons/info';
import LightbulbIcon from '~icons/keyline-icons/lightbulb';
import MegaphoneIcon from '~icons/keyline-icons/megaphone';
import OctagonAlertIcon from '~icons/keyline-icons/octagon-alert';
import TriangleAlertIcon from '~icons/keyline-icons/triangle-alert';
import { m } from '@/shared/i18n';
import type { CalloutProps } from './elements';

const tones = {
  caution: { icon: OctagonAlertIcon, title: m.md_callout_caution },
  important: { icon: MegaphoneIcon, title: m.md_callout_important },
  note: { icon: InfoIcon, title: m.md_callout_note },
  tip: { icon: LightbulbIcon, title: m.md_callout_tip },
  warning: { icon: TriangleAlertIcon, title: m.md_callout_warning },
} as const;

const callout = cva({
  base: {
    '& :is(p, ul, ol)': { marginBlock: 'none' },
    '& :is(p + p, p + ul, p + ol, ul + p, ol + p)': { marginBlockStart: 'sm' },
    '& :not(pre) > code': { bg: 'bg.base/60' },
    borderRadius: 'container',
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

const icon = css({ height: 'callout.icon', strokeWidth: 'stroke', width: 'icon' });
const body = css({ display: 'flex', flexDirection: 'column', minWidth: 'zero' });
const heading = css({ '& + *': { marginBlockStart: 'segment.gap' }, fontWeight: 'semibold' });

export function Callout({ children, title, tone }: CalloutProps) {
  const { icon: Icon, title: fallback } = tones[tone];
  return (
    <aside className={callout({ tone })} role={tone === 'caution' ? 'alert' : 'note'}>
      <Icon aria-hidden className={icon} />
      <div className={body}>
        <b className={heading}>{title ?? fallback()}</b>
        {children}
      </div>
    </aside>
  );
}
