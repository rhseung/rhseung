import type { ReactNode } from 'react';
import { css } from 'styled-system/css';

const styles = {
  article: css({
    display: 'grid',
    gridColumn: '1',
    gridRow: '1 / span 2',
    gridTemplateRows: 'subgrid',
  }),
  aside: css({ display: 'none', gridColumn: '2', gridRow: '2', xl: { display: 'block' } }),
  body: css({ minWidth: 'zero' }),
  layout: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'auto 1fr',
    xl: { columnGap: 'toc.gap', gridTemplateColumns: 'minmax(0, 1fr) token(sizes.toc)' },
  }),
};

export function DetailLayout({
  children,
  head,
  side,
}: {
  children: ReactNode;
  head: ReactNode;
  side?: ReactNode;
}) {
  return (
    <div className={styles.layout}>
      <article className={styles.article}>
        {head}
        <div className={styles.body}>{children}</div>
      </article>
      {side ? <aside className={styles.aside}>{side}</aside> : null}
    </div>
  );
}
