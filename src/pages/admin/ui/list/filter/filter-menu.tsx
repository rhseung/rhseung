import { css, cx } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import ListFilterIcon from '~icons/keyline-icons/list-filter';
import PenIcon from '~icons/keyline-icons/pen';
import { m } from '@/shared/i18n';
import { buttonStyle } from '@/shared/ui/button';
import { Menu } from '@/shared/ui/menu';
import { touchTarget } from '@/shared/ui/touch-target';
import type { Facet } from '../../../model/filter/facets';
import type { RowFilter } from '../../../model/filter/filter';
import { countOf, isPicked, toggle } from '../../../model/filter/filter';
import type { AdminRow } from '../../../model/rows';
import { TintedIcon } from '../../icon/icon-glyph';

const styles = {
  chosen: css({
    color: 'text.neutral.subtle',
    fontVariantNumeric: 'tabular-nums',
    sm: { display: 'none' },
  }),
  count: css({
    color: 'text.neutral.subtle',
    fontVariantNumeric: 'tabular-nums',
    minWidth: '[2ch]',
    textAlign: 'end',
  }),
  edit: css({ display: 'flex', marginBlockStart: 'xs', marginInlineStart: 'auto' }),
  head: css({ alignItems: 'center', display: 'flex' }),
  label: css({
    flex: '1',
    minWidth: 'zero',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  trigger: css({
    '&[data-popup-open]': { bg: 'border.neutral' },
    flex: 'none',
    smDown: { height: 'field.compact' },
  }),
};

export function FilterMenu({
  facets,
  filter,
  onChange,
  onEditCategories,
  rows,
}: {
  facets: Facet[];
  filter: RowFilter;
  onChange: (filter: RowFilter) => void;
  onEditCategories: () => void;
  rows: AdminRow[];
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className={cx(buttonStyle({ variant: 'soft' }), touchTarget, styles.trigger)}>
        <ListFilterIcon aria-hidden />
        {m.admin_filter()}
        {filter.picked.length > 0 ? (
          <span className={styles.chosen}>{filter.picked.length}</span>
        ) : null}
      </Menu.Trigger>
      <Menu.Popup size="filter">
        {facets.map(({ id, label, options }, index) => (
          <Menu.Group key={id}>
            {index > 0 ? <Menu.Separator /> : null}
            <div className={styles.head}>
              <Menu.GroupLabel>{label}</Menu.GroupLabel>
              {id === 'category' ? (
                <span className={styles.edit}>
                  <Menu.InlineItem
                    aria-label={m.editor_taxonomy_categories()}
                    onClick={onEditCategories}
                  >
                    <PenIcon aria-hidden />
                    {m.admin_edit()}
                  </Menu.InlineItem>
                </span>
              ) : null}
            </div>
            {options.map((option) => {
              const condition = { facet: id, value: option.value };
              const checked = isPicked(filter, condition);
              const count = countOf(rows, filter, condition);
              return (
                <Menu.CheckboxItem
                  checked={checked}
                  disabled={count === 0 && !checked}
                  key={option.value}
                  onCheckedChange={() => onChange(toggle(filter, condition))}
                >
                  <TintedIcon
                    hue={count === 0 && !checked ? null : option.hue}
                    icon={option.icon}
                  />
                  <span className={styles.label}>{option.label}</span>
                  {checked ? <CheckIcon aria-hidden /> : null}
                  <span className={styles.count}>{count}</span>
                </Menu.CheckboxItem>
              );
            })}
          </Menu.Group>
        ))}
      </Menu.Popup>
    </Menu.Root>
  );
}
