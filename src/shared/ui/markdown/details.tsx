import { css } from 'styled-system/css';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import type { DetailsProps } from './elements';

const styles = {
  body: css({
    '& > * + *': { marginBlockStart: 'sm' },
    borderBlockStartColor: 'border.neutral',
    borderBlockStartWidth: 'hairline',
    color: 'text.neutral.strong',
    paddingBlock: 'stack',
    paddingInline: 'md',
  }),
  chevron: css({
    '[open] > summary > &': { '& > svg': { transform: 'rotate(180deg)' } },
    '& > svg': {
      height: 'icon.tiny',
      transitionDuration: 'normal',
      transitionProperty: 'transform',
      transitionTimingFunction: 'out',
      width: 'icon.tiny',
    },
    alignItems: 'center',
    bg: 'text.neutral.strong/6',
    borderRadius: 'full',
    color: 'text.neutral',
    cornerShape: 'round',
    display: 'inline-flex',
    flex: 'none',
    height: 'tile.sm',
    justifyContent: 'center',
    'summary:hover > &': { color: 'text.neutral.strong' },
    width: 'tile.sm',
  }),
  root: css({ bg: 'bg.block', borderRadius: 'lg', overflow: 'hidden' }),
  summary: css({
    '&::-webkit-details-marker': { display: 'none' },
    alignItems: 'center',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    fontWeight: 'medium',
    gap: 'md',
    justifyContent: 'space-between',
    listStyle: 'none',
    paddingBlock: 'stack',
    paddingInline: 'md',
    position: 'relative',
    stateLayer: 'base',
  }),
};

export function Details({ children, summary }: DetailsProps) {
  return (
    <details className={styles.root}>
      <summary className={styles.summary}>
        {summary}
        <span aria-hidden className={styles.chevron}>
          <ChevronDownIcon />
        </span>
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
