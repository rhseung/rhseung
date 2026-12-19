import type { ReactNode } from 'react';
import { css } from 'styled-system/css';

const styles = {
  article: css({
    display: 'grid',
    gridColumn: '1',
    gridRow: '1 / span 3',
    gridTemplateRows: 'subgrid',
  }),
  aside: css({ display: 'none', gridColumn: '2', gridRow: '2', xl: { display: 'block' } }),
  body: css({ minWidth: 'zero' }),
  layout: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'auto 1fr auto',
    xl: { columnGap: 'toc.gap', gridTemplateColumns: 'minmax(0, 1fr) token(sizes.toc)' },
  }),
};

export function DetailLayout({
  children,
  foot,
  head,
  side,
}: {
  children: ReactNode;
  foot?: ReactNode;
  head: ReactNode;
  side?: ReactNode;
}) {
  return (
    <div className={styles.layout}>
      <article className={styles.article}>
        {head}
        <div className={styles.body}>{children}</div>
        <div className={styles.body}>{foot}</div>
      </article>
      {side ? <aside className={styles.aside}>{side}</aside> : null}
    </div>
  );
}
