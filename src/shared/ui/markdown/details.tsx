import { css } from 'styled-system/css';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import type { DetailsProps } from './elements';

const styles = {
  body: css({
    '& > * + *': { marginBlockStart: 'sm' },
    color: 'text.neutral.strong',
    paddingBlockEnd: 'md',
    textStyle: 'block.dense',
  }),
  chevron: css({
    '[open] > summary > &': { transform: 'rotate(180deg)' },
    color: 'text.neutral',
    flex: 'none',
    height: 'icon',
    marginBlockStart: 'focus',
    'summary:hover > &': { color: 'text.neutral.strong' },
    transitionDuration: 'normal',
    transitionProperty: 'transform',
    transitionTimingFunction: 'out',
    width: 'icon',
  }),
  root: css({
    '& + &': { borderBlockStartColor: 'border.neutral', borderBlockStartWidth: 'hairline' },
  }),
  summary: css({
    '&::-webkit-details-marker': { display: 'none' },
    alignItems: 'flex-start',
    borderRadius: 'indicator',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    fontWeight: 'medium',
    gap: 'md',
    justifyContent: 'space-between',
    listStyle: 'none',
    paddingBlock: 'md',
    textStyle: 'block.dense',
  }),
};

export function Details({ children, summary }: DetailsProps) {
  return (
    <details className={styles.root}>
      <summary className={styles.summary}>
        {summary}
        <ChevronDownIcon aria-hidden className={styles.chevron} />
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
