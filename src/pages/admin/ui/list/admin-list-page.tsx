import { useState } from 'react';
import { css } from 'styled-system/css';
import SearchXIcon from '~icons/keyline-icons/search-x';
import { m } from '@/shared/i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import { pageTarget } from '../../model/create-target';
import { facetsOf, withoutStale } from '../../model/filter/facets';
import { filterRows, isFiltered, noFilter } from '../../model/filter/filter';
import { groupRows } from '../../model/groups';
import type { AdminKindId } from '../../model/kinds';
import { adminKinds } from '../../model/kinds';
import type { AdminList } from '../../model/rows';
import { CreateButton } from './create-button';
import { ListFilter } from './filter/list-filter';
import { ListGroup } from './list-group';

const styles = {
  count: css({ color: 'text.neutral.subtle', fontVariantNumeric: 'tabular-nums' }),
  head: css({ alignItems: 'center', display: 'flex', gap: 'md', justifyContent: 'space-between' }),
  heading: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'heading',
    textStyle: 'headline.h2',
  }),
  headingIcon: css({
    color: 'text.scheme',
    flex: 'none',
    height: 'icon.heading',
    width: 'icon.heading',
  }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
};

export function AdminListPage({ kind, list }: { kind: AdminKindId; list: AdminList }) {
  const { icon: Icon, label } = adminKinds[kind];
  const [chosen, setChosen] = useState(noFilter);
  const facets = facetsOf(kind, list);
  const filter = withoutStale(facets, chosen);
  const target = pageTarget(kind);
  const total = list.rows.length;
  const groups = groupRows(kind, filterRows(list.rows, filter)).filter(
    (group) => group.rows.length > 0 || !isFiltered(filter),
  );
  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.heading}>
          <Icon aria-hidden className={styles.headingIcon} />
          {label()}
          <span className={styles.count}>{total}</span>
        </h1>
        {target ? <CreateButton target={target} /> : null}
      </div>
      {total > 0 ? (
        <ListFilter
          facets={facets}
          filter={filter}
          label={label()}
          list={list}
          onChange={setChosen}
        />
      ) : null}
      {groups.length === 0 ? (
        <EmptyState icon={total === 0 ? Icon : SearchXIcon}>
          {total === 0 ? m.admin_empty() : m.admin_no_match()}
        </EmptyState>
      ) : (
        <div>
          {groups.map((group) => (
            <ListGroup group={group} key={group.id} kind={kind} />
          ))}
        </div>
      )}
    </div>
  );
}
