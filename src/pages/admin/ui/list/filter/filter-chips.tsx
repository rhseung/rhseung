import { css, cva } from 'styled-system/css';
import XIcon from '~icons/keyline-icons/x';
import { m } from '@/shared/i18n';
import type { Facet } from '../../../model/filter/facets';
import type { RowFilter } from '../../../model/filter/filter';
import { toggle } from '../../../model/filter/filter';
import { TintedIcon } from '../../icon/icon-glyph';
import { useEdgeFade } from './use-edge-fade';

const touch = {
  _after: { content: '""', insetBlock: '-chip.inset', insetInline: 'none', position: 'absolute' },
  position: 'relative',
} as const;

const styles = {
  chip: cva({
    base: {
      _active: { transform: 'scale(0.96)' },
      alignItems: 'center',
      borderRadius: 'full',
      cornerShape: 'round',
      cursor: 'pointer',
      display: 'inline-flex',
      flex: 'none',
      gap: 'control.gap',
      height: 'control',
      smDown: touch,
      stateLayer: 'base',
      textStyle: 'control.base',
      transitionDuration: 'press',
      transitionProperty: 'transform',
      transitionTimingFunction: 'out',
      whiteSpace: 'nowrap',
    },
    variants: {
      kind: {
        clear: {
          _hover: { color: 'text.neutral.strong' },
          color: 'text.neutral',
          paddingInline: 'control.gap',
        },
        condition: {
          '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
          '& > svg:last-child': { color: 'text.neutral' },
          boxShadow: 'control.outline',
          color: 'text.neutral.strong',
          paddingInline: 'control.inline.tiny',
          smDown: { gap: 'toc.item', paddingInline: 'sm' },
        },
      },
    },
  }),
  root: css({ display: 'contents', smDown: { display: 'flex', gap: 'sm', width: 'full' } }),
  strip: css({
    display: 'contents',
    smDown: {
      display: 'flex',
      flex: '1',
      gap: 'control.gap',
      marginBlock: '-chip.inset',
      maskImage:
        '[linear-gradient(to right, transparent, #000 var(--fade-start, 0px), #000 calc(100% - var(--fade-end, 0px)), transparent)]',
      minWidth: 'zero',
      overflowX: 'auto',
      paddingBlock: 'chip.inset',
      scrollbarWidth: 'none',
    },
  }),
};

export function FilterChips({
  facets,
  filter,
  onChange,
}: {
  facets: Facet[];
  filter: RowFilter;
  onChange: (filter: RowFilter) => void;
}) {
  const strip = useEdgeFade(filter.picked);
  const chips = filter.picked.flatMap((condition) => {
    const option = facets
      .find(({ id }) => id === condition.facet)
      ?.options.find(({ value }) => value === condition.value);
    return option ? [{ condition, option }] : [];
  });
  if (chips.length === 0) {
    return null;
  }
  return (
    <div className={styles.root}>
      <div className={styles.strip} ref={strip}>
        {chips.map(({ condition, option }) => (
          <button
            aria-label={m.admin_filter_remove({ label: option.label })}
            className={styles.chip({ kind: 'condition' })}
            key={`${condition.facet} ${condition.value}`}
            onClick={() => onChange(toggle(filter, condition))}
            type="button"
          >
            <TintedIcon hue={option.hue} icon={option.icon} />
            {option.label}
            <XIcon aria-hidden />
          </button>
        ))}
      </div>
      {chips.length > 1 ? (
        <button
          className={styles.chip({ kind: 'clear' })}
          onClick={() => onChange({ ...filter, picked: [] })}
          type="button"
        >
          {m.admin_filter_clear()}
        </button>
      ) : null}
    </div>
  );
}
