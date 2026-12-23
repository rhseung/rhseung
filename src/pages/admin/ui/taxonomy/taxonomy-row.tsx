import { css, cva, cx } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import { m } from '@/shared/i18n';
import { buttonStyle } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/form';
import { touchTarget } from '@/shared/ui/touch-target';
import type { TaxonomyDraft } from '../../model/taxonomy/draft';
import { IconPicker } from '../icon/icon-picker';

const columns = cva({
  base: {
    alignItems: 'center',
    display: 'grid',
    flex: '1',
    gap: 'sm',
    gridTemplateColumns: 'token(sizes.field) minmax(0, 1fr) minmax(0, 1fr) token(sizes.control)',
    minWidth: 'zero',
  },
  variants: {
    head: {
      false: {
        smDown: {
          gridTemplateAreas: '"icon ko remove" ". en ."',
          gridTemplateColumns: 'token(sizes.field) minmax(0, 1fr) token(sizes.control)',
          paddingBlockEnd: 'stack',
        },
      },
      true: { color: 'text.neutral', smDown: { display: 'none' }, textStyle: 'meta.c1' },
    },
    sortable: { false: {}, true: { paddingInlineStart: 'sortable.handle' } },
  },
});

const styles = {
  en: css({ minWidth: 'zero', smDown: { gridArea: 'en' } }),
  ko: css({ minWidth: 'zero', smDown: { gridArea: 'ko' } }),
  remove: css({ smDown: { gridArea: 'remove' } }),
};

export function TaxonomyHead({ sortable }: { sortable: boolean }) {
  return (
    <div aria-hidden className={columns({ head: true, sortable })}>
      <span>{m.editor_taxonomy_icon()}</span>
      <span>{m.editor_korean()}</span>
      <span>{m.editor_english()}</span>
    </div>
  );
}

export function TaxonomyRow({
  item,
  last,
  leading,
  onChange,
  onRemove,
}: {
  item: TaxonomyDraft;
  last: boolean;
  leading: string[];
  onChange: (patch: Partial<Omit<TaxonomyDraft, 'key'>>) => void;
  onRemove: (trigger: HTMLButtonElement) => void;
}) {
  const { hue, icon, label } = item;
  const name = label.ko || m.taxonomy_new_item();
  return (
    <div className={columns({ head: false })}>
      <IconPicker hue={hue} icon={icon} label={name} leading={leading} onChange={onChange} />
      <div className={styles.ko}>
        <TextField
          aria-label={`${m.editor_korean()} ${name}`}
          autoComplete="off"
          onChange={(event) => onChange({ label: { ...label, ko: event.target.value } })}
          placeholder={m.editor_korean()}
          value={label.ko}
        />
      </div>
      <div className={styles.en}>
        <TextField
          aria-label={`${m.editor_english()} ${name}`}
          autoComplete="off"
          onChange={(event) => onChange({ label: { ...label, en: event.target.value } })}
          placeholder={m.editor_english()}
          value={label.en}
        />
      </div>
      <button
        aria-label={m.taxonomy_remove({ label: name })}
        className={cx(buttonStyle({ shape: 'icon' }), touchTarget, styles.remove)}
        disabled={last}
        onClick={(event) => onRemove(event.currentTarget)}
        title={last ? m.taxonomy_last() : undefined}
        type="button"
      >
        <BinIcon aria-hidden />
      </button>
    </div>
  );
}
