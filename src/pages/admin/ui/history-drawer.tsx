import { useState } from 'react';
import { css, cx } from 'styled-system/css';
import HistoryIcon from '~icons/keyline-icons/history';
import XIcon from '~icons/keyline-icons/x';
import { m } from '@/shared/i18n';
import { minuteLabel } from '@/shared/lib/period';
import { Temporal } from '@/shared/lib/temporal';
import { IconButton } from '@/shared/ui/button';
import { Drawer } from '@/shared/ui/drawer';
import { Spinner } from '@/shared/ui/pending';
import type { EditableKind } from '../model/entry';
import { listAdminRevisions } from '../server/functions';
import { metaItem } from './meta-fields';

const styles = {
  current: css({ color: 'text.neutral.subtle' }),
  empty: css({
    color: 'text.neutral',
    paddingBlock: 'sm',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b2',
  }),
  header: css({ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }),
  list: css({ display: 'flex', flexDirection: 'column', overflowY: 'auto' }),
  row: css({
    '&[aria-current=true]': { bg: 'text.neutral.strong/7', color: 'text.neutral.strong' },
    alignItems: 'baseline',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    fontVariantNumeric: 'tabular-nums',
    gap: 'sm',
    justifyContent: 'space-between',
    paddingBlock: 'sm',
    paddingInline: 'control.inline.tiny',
    stateLayer: 'base',
    textAlign: 'start',
    textStyle: 'body.b2',
  }),
  spinner: css({ display: 'flex', justifyContent: 'center', paddingBlock: 'md' }),
};

export interface RevisionRow {
  createdAt: number;
  id: number;
}

export function HistoryDrawer({
  kind,
  onPick,
  picked,
  slug,
}: {
  kind: EditableKind;
  onPick: (row: RevisionRow) => void;
  picked: number | undefined;
  slug: string;
}) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<RevisionRow[] | null>(null);
  return (
    <Drawer.Root
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setRows(null);
          void listAdminRevisions({ data: { kind, slug } }).then(setRows);
        }
      }}
      open={open}
      swipeDirection="right"
    >
      <Drawer.Trigger className={metaItem({ as: 'control', edge: true })}>
        <HistoryIcon aria-hidden />
        {m.editor_history()}
      </Drawer.Trigger>
      <Drawer.Popup>
        <header className={styles.header}>
          <Drawer.Title>{m.editor_history()}</Drawer.Title>
          <Drawer.Close render={<IconButton aria-label={m.editor_close()} />}>
            <XIcon aria-hidden />
          </Drawer.Close>
        </header>
        {rows === null ? (
          <div className={styles.spinner}>
            <Spinner />
          </div>
        ) : rows.length === 0 ? (
          <p className={styles.empty}>{m.editor_history_empty()}</p>
        ) : (
          <div className={styles.list}>
            {rows.map((row, index) => (
              <button
                aria-current={row.id === picked}
                className={cx(styles.row)}
                key={row.id}
                onClick={() => {
                  onPick(row);
                  setOpen(false);
                }}
                type="button"
              >
                {minuteLabel(Temporal.Instant.fromEpochMilliseconds(row.createdAt))}
                {index === 0 ? (
                  <span className={styles.current}>{m.editor_history_latest()}</span>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </Drawer.Popup>
    </Drawer.Root>
  );
}
