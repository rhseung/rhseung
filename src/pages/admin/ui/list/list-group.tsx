import { useId } from 'react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import type { RowGroup } from '../../model/groups';
import type { AdminKindId } from '../../model/kinds';
import { AddButton } from './create-button';
import { ListRow } from './list-row';

const styles = {
  empty: css({
    alignItems: 'center',
    color: 'text.neutral.subtle',
    display: 'flex',
    minHeight: 'row',
    textStyle: 'list.note',
  }),
  group: css({
    boxShadow: 'divider.top',
    display: 'grid',
    gap: 'lg',
    gridTemplateColumns: 'token(sizes.rail.compact) minmax(0, 1fr)',
    paddingBlock: 'post.head',
    smDown: { gap: 'xs', gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  label: css({
    alignItems: 'center',
    color: 'text.neutral',
    display: 'flex',
    minHeight: 'row',
    textStyle: 'list.year',
  }),
  rail: css({
    alignItems: 'flex-start',
    display: 'flex',
    flexDirection: 'column',
    gap: 'xs',
    smDown: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  }),
  rows: css({ display: 'flex', flexDirection: 'column', minWidth: 'zero' }),
};

export function ListGroup({ group, kind }: { group: RowGroup; kind: AdminKindId }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={styles.group}>
      <div className={styles.rail}>
        <h2 className={styles.label} id={id}>
          {group.label}
        </h2>
        {group.target ? <AddButton label={group.label} target={group.target} /> : null}
      </div>
      <div className={styles.rows}>
        {group.rows.length === 0 ? <p className={styles.empty}>{m.admin_empty()}</p> : null}
        {group.rows.map((row) => (
          <ListRow key={row.slug} kind={kind} row={row} />
        ))}
      </div>
    </section>
  );
}
