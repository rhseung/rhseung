import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { css, cva } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import { m } from '@/shared/i18n';
import { Button, IconButton } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { AddRow, SortableList, TextField } from '@/shared/ui/form';
import { ScrollArea } from '@/shared/ui/scroll-area';
import type { TaxonomyItem, TaxonomyKind } from '../model/taxonomy';
import { saveTaxonomy } from '../server/functions';
import { IconPicker } from './icon-picker';

const columns = cva({
  base: {
    alignItems: 'center',
    columnGap: 'sm',
    display: 'grid',
    flex: '1',
    gridTemplateColumns:
      'token(sizes.taxonomy.slug) minmax(0, 1fr) minmax(0, 1fr) token(sizes.control)',
    minWidth: 'zero',
    rowGap: 'sm',
  },
  variants: {
    head: {
      false: {},
      true: { color: 'text.neutral', textStyle: 'meta.c1' },
    },
    icons: {
      false: {},
      true: {
        gridTemplateColumns:
          'token(sizes.field) token(sizes.taxonomy.slug) minmax(0, 1fr) minmax(0, 1fr) token(sizes.control)',
      },
    },
    sortable: {
      false: {},
      true: { paddingInlineStart: 'sortable.handle' },
    },
  },
});

const styles = {
  error: css({ color: 'text.danger', textStyle: 'body.b3' }),
  head: css({ display: 'flex', flexDirection: 'column', gap: 'xs' }),
  list: css({ flex: '1', marginInline: '-dialog.inset', maxHeight: 'taxonomy.list' }),
  rows: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'sm',
    paddingBlock: 'focus',
    paddingInline: 'dialog.inset',
  }),
  slug: css({
    color: 'text.neutral',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textStyle: 'field',
    whiteSpace: 'nowrap',
  }),
};

interface Draft {
  fresh: boolean;
  icon?: string;
  key: string;
  label: { en: string; ko: string };
  slug: string;
  used: boolean;
}

function drafts(items: TaxonomyItem[]): Draft[] {
  return items.map((item) => ({ ...item, fresh: false, key: item.slug }));
}

export function TaxonomyDialog({
  items,
  kind,
  onOpenChange,
  open,
}: {
  items: TaxonomyItem[];
  kind: TaxonomyKind;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const router = useRouter();
  const [list, setList] = useState(() => drafts(items));
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const sortable = kind === 'categories';
  const update = (index: number, patch: Partial<Draft>) =>
    setList(list.map((each, at) => (at === index ? { ...each, ...patch } : each)));
  const save = () => {
    setPending(true);
    setFailed(false);
    saveTaxonomy({
      data: {
        items: list.map(({ icon, label, slug }) => ({ ...(icon ? { icon } : null), label, slug })),
        kind,
      },
    })
      .then(async () => {
        await router.invalidate();
        onOpenChange(false);
      })
      .catch(() => setFailed(true))
      .finally(() => setPending(false));
  };
  const row = (item: Draft, index: number) => (
    <div className={columns({ icons: !sortable })}>
      {sortable ? null : (
        <IconPicker
          label={item.label.ko || item.slug}
          onChange={(icon) => update(index, { icon })}
          value={item.icon ?? ''}
        />
      )}
      {item.fresh ? (
        <TextField
          aria-label={m.editor_taxonomy_slug()}
          autoComplete="off"
          onChange={(event) =>
            update(index, {
              slug: event.target.value.toLowerCase().replaceAll(/[^a-z0-9-]/g, '-'),
            })
          }
          placeholder={m.editor_taxonomy_slug()}
          spellCheck={false}
          value={item.slug}
        />
      ) : (
        <span className={styles.slug}>{item.slug}</span>
      )}
      <TextField
        aria-label={`${m.editor_korean()} ${item.slug}`}
        onChange={(event) => update(index, { label: { ...item.label, ko: event.target.value } })}
        placeholder={m.editor_korean()}
        value={item.label.ko}
      />
      <TextField
        aria-label={`${m.editor_english()} ${item.slug}`}
        onChange={(event) => update(index, { label: { ...item.label, en: event.target.value } })}
        placeholder={m.editor_english()}
        value={item.label.en}
      />
      <IconButton
        aria-label={item.used ? m.editor_taxonomy_used() : m.editor_remove()}
        disabled={item.used}
        onClick={() => setList(list.filter((_, at) => at !== index))}
        title={item.used ? m.editor_taxonomy_used() : undefined}
      >
        <BinIcon aria-hidden />
      </IconButton>
    </div>
  );
  return (
    <Dialog.Root
      onOpenChange={(next) => {
        if (next) {
          setList(drafts(items));
          setFailed(false);
        }
        onOpenChange(next);
      }}
      open={open}
    >
      <Dialog.Popup size="form">
        <div className={styles.head}>
          <Dialog.Title>
            {sortable ? m.editor_taxonomy_categories() : m.editor_taxonomy_link_kinds()}
          </Dialog.Title>
          <Dialog.Description>
            {sortable ? m.editor_taxonomy_categories_hint() : m.editor_taxonomy_link_kinds_hint()}
          </Dialog.Description>
        </div>
        <ScrollArea className={styles.list}>
          <div className={styles.rows}>
            <div aria-hidden className={columns({ head: true, icons: !sortable, sortable })}>
              {sortable ? null : <span>{m.editor_taxonomy_icon()}</span>}
              <span>{m.editor_taxonomy_slug()}</span>
              <span>{m.editor_korean()}</span>
              <span>{m.editor_english()}</span>
            </div>
            {sortable ? (
              <SortableList
                handleLabel={(index) => m.editor_reorder({ label: list[index]?.label.ko ?? '' })}
                itemKey={(item) => item.key}
                items={list}
                onMove={(from, to) => {
                  const next = [...list];
                  const [moved] = next.splice(from, 1);
                  if (moved) {
                    next.splice(to, 0, moved);
                    setList(next);
                  }
                }}
                renderItem={row}
              />
            ) : (
              list.map((item, index) => <div key={item.key}>{row(item, index)}</div>)
            )}
            <AddRow
              onClick={() =>
                setList([
                  ...list,
                  {
                    fresh: true,
                    key: crypto.randomUUID(),
                    label: { en: '', ko: '' },
                    slug: '',
                    used: false,
                  },
                ])
              }
            >
              {sortable ? m.editor_taxonomy_add_category() : m.editor_taxonomy_add_link_kind()}
            </AddRow>
          </div>
        </ScrollArea>
        {failed ? <p className={styles.error}>{m.editor_taxonomy_failed()}</p> : null}
        <Dialog.Actions>
          <Dialog.Close render={<Button size="field" variant="soft" />}>
            {m.editor_cancel()}
          </Dialog.Close>
          <Button onClick={save} pending={pending} size="field" variant="solid">
            {m.editor_taxonomy_save()}
          </Button>
        </Dialog.Actions>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
