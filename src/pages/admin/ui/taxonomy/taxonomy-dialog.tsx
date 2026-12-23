import { useRouter } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { css } from 'styled-system/css';
import UndoIcon from '~icons/keyline-icons/undo';
import { m } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { AddRow, SortableList } from '@/shared/ui/form';
import { ScrollArea } from '@/shared/ui/scroll-area';
import type { TaxonomyDraft, TaxonomyEdit } from '../../model/taxonomy/draft';
import {
  addItem,
  moveItem,
  patchItem,
  removeItem,
  startEdit,
  toSave,
  undoRemoval,
  usesOf,
} from '../../model/taxonomy/draft';
import type { Moves, TaxonomyItem, TaxonomyKind } from '../../model/taxonomy/item';
import { taxonomyKinds } from '../../model/taxonomy/kinds';
import { saveTaxonomy } from '../../server/functions';
import { MoveDialog } from './move-dialog';
import { TaxonomyHead, TaxonomyRow } from './taxonomy-row';

const styles = {
  error: css({ color: 'text.danger', textStyle: 'body.b3' }),
  head: css({ display: 'flex', flexDirection: 'column', gap: 'xs' }),
  list: css({
    display: 'flex',
    flexDirection: 'column',
    marginInline: '-dialog.inset',
  }),
  removed: css({
    alignItems: 'center',
    display: 'flex',
    gap: 'stack',
    justifyContent: 'space-between',
    textStyle: 'body.b3',
  }),
  rows: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'sm',
    paddingBlock: 'focus',
    paddingInline: 'dialog.inset',
  }),
};

function removalText(edit: TaxonomyEdit, before: TaxonomyEdit, kind: TaxonomyKind) {
  const last = edit.removals.at(-1);
  if (!last) {
    return '';
  }
  const label = last.item.label.ko || m.taxonomy_new_item();
  const to = before.items.find(({ key }) => key === last.to)?.label.ko;
  return to
    ? taxonomyKinds[kind].moved({ count: usesOf(before, last.item.key), label, to })
    : m.taxonomy_removed({ label });
}

export function TaxonomyDialog({
  items,
  kind,
  onOpenChange,
  onSaved,
  open,
}: {
  items: TaxonomyItem[];
  kind: TaxonomyKind;
  onOpenChange: (open: boolean) => void;
  onSaved?: (moves: Moves) => void;
  open: boolean;
}) {
  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Popup size="form">
        <TaxonomyForm
          items={items}
          kind={kind}
          onClose={() => onOpenChange(false)}
          {...(onSaved ? { onSaved } : null)}
        />
      </Dialog.Popup>
    </Dialog.Root>
  );
}

function TaxonomyForm({
  items,
  kind,
  onClose,
  onSaved,
}: {
  items: TaxonomyItem[];
  kind: TaxonomyKind;
  onClose: () => void;
  onSaved?: (moves: Moves) => void;
}) {
  const router = useRouter();
  const definition = taxonomyKinds[kind];
  const { leadingIcons, sortable } = definition;
  const [edit, setEdit] = useState(() => startEdit(items));
  const [moving, setMoving] = useState<string>();
  const [status, setStatus] = useState<'failed' | 'idle' | 'saving'>('idle');
  const trigger = useRef<HTMLButtonElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const incomplete = edit.items.some(({ label }) => label.ko.trim() === '');
  const save = () => {
    const data = toSave(edit, definition.fallbackSlug);
    setStatus('saving');
    saveTaxonomy({ data: { ...data, kind } })
      .then(async () => {
        onSaved?.(data.moves);
        await router.invalidate();
        onClose();
      })
      .catch(() => setStatus('failed'));
  };
  const row = (item: TaxonomyDraft) => (
    <TaxonomyRow
      item={item}
      last={edit.items.length === 1}
      leading={leadingIcons}
      onChange={(patch) => setEdit((current) => patchItem(current, item.key, patch))}
      onRemove={(button) => {
        if (usesOf(edit, item.key) > 0) {
          trigger.current = button;
          setMoving(item.key);
        } else {
          setEdit(removeItem(edit, item.key));
        }
      }}
    />
  );
  return (
    <>
      <div className={styles.head}>
        <Dialog.Title>{definition.title()}</Dialog.Title>
        <Dialog.Description>{definition.hint()}</Dialog.Description>
      </div>
      <ScrollArea className={styles.list}>
        <div className={styles.rows}>
          <TaxonomyHead sortable={sortable} />
          {sortable ? (
            <SortableList
              handleLabel={(index) =>
                m.editor_reorder({ label: edit.items[index]?.label.ko ?? '' })
              }
              itemKey={(item) => item.key}
              items={edit.items}
              onMove={(from, to) => setEdit(moveItem(edit, from, to))}
              renderItem={row}
              stacked
            />
          ) : (
            edit.items.map((item) => <div key={item.key}>{row(item)}</div>)
          )}
          <AddRow onClick={() => setEdit(addItem(edit, crypto.randomUUID()))}>
            {definition.add()}
          </AddRow>
        </div>
      </ScrollArea>
      {edit.removals.length > 0 ? (
        <div className={styles.removed} role="status">
          <span>{removalText(edit, undoRemoval(edit), kind)}</span>
          <Button onClick={() => setEdit(undoRemoval(edit))} ref={undo} size="tiny" variant="soft">
            <UndoIcon aria-hidden />
            {m.taxonomy_undo()}
          </Button>
        </div>
      ) : null}
      {status === 'failed' ? <p className={styles.error}>{m.editor_taxonomy_failed()}</p> : null}
      <Dialog.Actions>
        <Dialog.Close render={<Button size="field" variant="soft" />}>
          {m.editor_cancel()}
        </Dialog.Close>
        <Button
          disabled={incomplete}
          onClick={save}
          pending={status === 'saving'}
          size="field"
          variant="solid"
        >
          {m.editor_taxonomy_save()}
        </Button>
      </Dialog.Actions>
      <MoveDialog
        count={moving ? usesOf(edit, moving) : 0}
        finalFocus={() => (trigger.current?.isConnected ? trigger.current : undo.current)}
        item={edit.items.find(({ key }) => key === moving)}
        kind={definition}
        onMove={(to) => {
          if (moving) {
            setEdit(removeItem(edit, moving, to));
            setMoving(undefined);
          }
        }}
        onOpenChange={(next) => {
          if (!next) {
            setMoving(undefined);
          }
        }}
        targets={edit.items.filter(({ key, label }) => key !== moving && label.ko.trim() !== '')}
      />
    </>
  );
}
