import { css } from 'styled-system/css';
import SearchIcon from '~icons/keyline-icons/search';
import { m } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/form';
import { Segmented } from '@/shared/ui/segmented';
import type { RowFilter } from '../../model/filter';
import { filterRows } from '../../model/filter';
import type { AdminList } from '../../model/rows';

const all = 'all';

const styles = {
  count: css({ color: 'text.neutral.subtle' }),
  narrow: css({
    alignItems: 'center',
    display: 'flex',
    flex: '1',
    gap: 'stack',
    justifyContent: 'flex-end',
    smDown: { flex: 'none', width: 'full' },
  }),
  search: css({
    flex: '1',
    maxWidth: 'input',
    minWidth: '[150px]',
    smDown: { maxWidth: 'full' },
  }),
  tools: css({
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'heading',
  }),
};

export function ListTools({
  filter,
  label,
  list: { categories, rows },
  onChange,
}: {
  filter: RowFilter;
  label: string;
  list: AdminList;
  onChange: (filter: RowFilter) => void;
}) {
  const countOf = (category: string) => filterRows(rows, { ...filter, category }).length;
  const item = (text: string, category: string) => ({
    label: (
      <>
        {text} <span className={styles.count}>{countOf(category)}</span>
      </>
    ),
    value: category || all,
  });
  return (
    <div className={styles.tools}>
      {categories.length > 0 ? (
        <Segmented
          aria-label={m.admin_categories()}
          items={[
            item(m.project_category_all(), ''),
            ...categories.map((category) => item(category.label, category.slug)),
          ]}
          onValueChange={(value) => onChange({ ...filter, category: value === all ? '' : value })}
          value={filter.category || all}
        />
      ) : null}
      <div className={styles.narrow}>
        <Button
          aria-pressed={filter.drafts}
          onClick={() => onChange({ ...filter, drafts: !filter.drafts })}
          variant={filter.drafts ? 'solid' : 'soft'}
        >
          {m.admin_draft()}
        </Button>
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
      </div>
    </div>
  );
}
