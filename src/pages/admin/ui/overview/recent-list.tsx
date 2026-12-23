import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { dayLabel } from '@/shared/lib/period';
import { Temporal } from '@/shared/lib/temporal';
import { entryLink } from '../../model/entry-link';
import { adminKinds } from '../../model/kinds';
import type { RecentRow } from '../../model/overview';

const styles = {
  date: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  icon: css({ color: 'text.scheme', height: 'icon', width: 'icon' }),
  row: css({
    '&:hover [data-title]': {
      textDecorationColor: 'border.neutral.strong',
      textDecorationLine: 'underline',
      textUnderlineOffset: '3px',
    },
    alignItems: 'center',
    boxShadow: 'divider.bottom',
    color: 'inherit',
    display: 'grid',
    focusRing: 'visible',
    gap: 'stack',
    gridTemplateColumns: 'token(sizes.icon) minmax(0, 1fr) auto',
    paddingBlock: 'stack',
  }),
  rows: css({ boxShadow: 'divider.top' }),
  section: css({ display: 'flex', flexDirection: 'column', gap: 'stack', minWidth: 'zero' }),
  title: css({
    '&[data-empty]': { color: 'text.placeholder' },
    color: 'text.neutral.strong',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textStyle: 'body.b2',
    whiteSpace: 'nowrap',
  }),
  titleLine: css({ color: 'text.neutral.strong', textStyle: 'headline.h6' }),
};

export function RecentList({ rows }: { rows: RecentRow[] }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.titleLine}>{m.admin_recent()}</h2>
      <div className={styles.rows}>
        {rows.map((row) => {
          const { hue, icon: Icon } = adminKinds[row.kind];
          return (
            <Link
              {...entryLink(row.kind, row)}
              className={styles.row}
              data-scheme={hue}
              key={`${row.kind}/${row.type ?? ''}/${row.slug}`}
            >
              <Icon aria-hidden className={styles.icon} />
              <span className={styles.title} data-empty={row.title ? undefined : ''} data-title="">
                {row.title || m.editor_title_empty()}
              </span>
              <span className={styles.date}>
                {dayLabel(Temporal.Instant.fromEpochMilliseconds(row.updated))}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
