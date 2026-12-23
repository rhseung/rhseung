import { useState } from 'react';
import { css } from 'styled-system/css';
import SearchIcon from '~icons/keyline-icons/search';
import { m } from '@/shared/i18n';
import { TextField } from '@/shared/ui/form';
import type { Facet } from '../../../model/filter/facets';
import type { RowFilter } from '../../../model/filter/filter';
import type { AdminList } from '../../../model/rows';
import { TaxonomyDialog } from '../../taxonomy/taxonomy-dialog';
import { FilterChips } from './filter-chips';
import { FilterMenu } from './filter-menu';

const styles = {
  conditions: css({
    display: 'flex',
    flex: '1',
    flexWrap: 'wrap',
    gap: 'sm',
    smDown: { display: 'contents' },
  }),
  root: css({
    alignItems: 'flex-start',
    display: 'flex',
    gap: 'md',
    smDown: { columnGap: 'sm', flexWrap: 'wrap', rowGap: 'inner' },
  }),
  search: css({
    '& > div': { smDown: { height: 'field.compact' } },
    flex: 'none',
    smDown: { flex: '1', minWidth: '[60%]', order: '-1' },
    width: '[200px]',
  }),
  trigger: css({ display: 'contents', smDown: { display: 'block', order: '-2' } }),
};

export function ListFilter({
  facets,
  filter,
  label,
  list,
  onChange,
}: {
  facets: Facet[];
  filter: RowFilter;
  label: string;
  list: AdminList;
  onChange: (filter: RowFilter) => void;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div className={styles.root}>
      <div className={styles.conditions}>
        <div className={styles.trigger}>
          <FilterMenu
            facets={facets}
            filter={filter}
            onChange={onChange}
            onEditCategories={() => setEditing(true)}
            rows={list.rows}
          />
        </div>
        <FilterChips facets={facets} filter={filter} onChange={onChange} />
      </div>
      <div className={styles.search}>
        <TextField
          aria-label={m.admin_find({ label })}
          icon={SearchIcon}
          onChange={(event) => onChange({ ...filter, query: event.target.value })}
          placeholder={m.admin_find_placeholder()}
          shape="round"
          size="tiny"
          type="search"
          value={filter.query}
        />
      </div>
      <TaxonomyDialog
        items={list.categories}
        kind="categories"
        onOpenChange={setEditing}
        open={editing}
      />
    </div>
  );
}
