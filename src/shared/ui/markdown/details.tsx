import { css } from 'styled-system/css';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import type { DetailsProps } from './elements';

const styles = {
  body: css({
    '& > * + *': { marginBlockStart: 'sm' },
    marginBlockStart: 'xs',
    paddingInlineStart: 'lg',
  }),
  chevron: css({
    '[open] > summary > &': { transform: 'rotate(90deg)' },
    color: 'text.neutral',
    flex: 'none',
    height: 'icon',
    transitionDuration: 'normal',
    transitionProperty: 'transform',
    transitionTimingFunction: 'out',
    width: 'icon',
  }),
  summary: css({
    '&::-webkit-details-marker': { display: 'none' },
    alignItems: 'center',
    borderRadius: 'full',
    color: 'text.neutral.strong',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'flex',
    fontWeight: 'medium',
    gap: 'sm',
    listStyle: 'none',
    marginInline: '-sm',
    paddingBlock: 'xs',
    paddingInline: 'sm',
    stateLayer: 'base',
    width: 'fit',
  }),
};

export function Details({ children, summary }: DetailsProps) {
  return (
    <details>
      <summary className={styles.summary}>
        <ChevronRightIcon aria-hidden className={styles.chevron} />
        {summary}
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
