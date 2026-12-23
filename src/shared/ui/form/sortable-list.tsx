import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { css, cva, cx } from 'styled-system/css';
import GripVerticalIcon from '~icons/keyline-icons/grip-vertical';
import PlusIcon from '~icons/keyline-icons/plus';
import { touchTarget } from '../touch-target';

const styles = {
  add: css({
    '& svg': { flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    borderColor: 'border.neutral.strong',
    borderRadius: 'field',
    borderStyle: 'dashed',
    borderWidth: 'hairline',
    color: 'text.neutral',
    cursor: 'pointer',
    display: 'flex',
    focusRing: 'visible',
    gap: 'control.gap',
    height: 'field',
    justifyContent: 'center',
    stateLayer: 'base',
    textStyle: 'field',
    width: 'full',
  }),
  handle: css({
    '& svg': { height: 'icon', width: 'icon' },
    alignItems: 'center',
    borderRadius: 'field.tiny',
    color: 'text.neutral',
    cursor: 'grab',
    display: 'inline-flex',
    flex: 'none',
    focusRing: 'visible',
    height: 'control',
    justifyContent: 'center',
    stateLayer: 'base',
    width: 'control',
  }),
  list: css({ display: 'flex', flexDirection: 'column', gap: 'sm' }),
  row: cva({
    base: {
      '&[data-dragging]': { opacity: 'dragging' },
      '&[data-over=after]': { boxShadow: 'drop.after' },
      '&[data-over=before]': { boxShadow: 'drop.before' },
      alignItems: 'center',
      display: 'flex',
      gap: 'sm',
    },
    variants: {
      stacked: {
        false: {},
        true: {
          '& > [data-handle]': { smDown: { marginBlockStart: 'xs' } },
          smDown: { alignItems: 'flex-start' },
        },
      },
    },
  }),
};

export function SortableList<T>({
  handleLabel,
  itemKey,
  items,
  onMove,
  renderItem,
  stacked = false,
}: {
  handleLabel: (index: number) => string;
  itemKey: (item: T, index: number) => string;
  items: T[];
  onMove: (from: number, to: number) => void;
  renderItem: (item: T, index: number) => ReactNode;
  stacked?: boolean;
}) {
  const rows = useRef(new Map<string, HTMLDivElement>());
  const [dragging, setDragging] = useState<number>();
  const [over, setOver] = useState<{ after: boolean; index: number }>();
  const list = useRef<HTMLDivElement>(null);
  const refocus = useRef<number>(undefined);
  useEffect(() => {
    if (refocus.current !== undefined) {
      list.current?.children[refocus.current]?.querySelector<HTMLElement>('[data-handle]')?.focus();
      refocus.current = undefined;
    }
  }, [items]);
  const drop = () => {
    if (dragging !== undefined && over) {
      const target = over.index + (over.after ? 1 : 0);
      const to = target > dragging ? target - 1 : target;
      if (to !== dragging) {
        onMove(dragging, to);
      }
    }
    setDragging(undefined);
    setOver(undefined);
  };
  return (
    <div className={styles.list} ref={list}>
      {items.map((item, index) => {
        const key = itemKey(item, index);
        return (
          <div
            className={styles.row({ stacked })}
            data-dragging={dragging === index ? '' : undefined}
            data-over={
              over?.index === index && dragging !== undefined
                ? over.after
                  ? 'after'
                  : 'before'
                : undefined
            }
            key={key}
            onDragOver={(event) => {
              if (dragging !== undefined) {
                event.preventDefault();
                const box = event.currentTarget.getBoundingClientRect();
                setOver({ after: event.clientY > box.top + box.height / 2, index });
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              drop();
            }}
            ref={(node) => {
              if (node) {
                rows.current.set(key, node);
              } else {
                rows.current.delete(key);
              }
            }}
          >
            <button
              aria-label={handleLabel(index)}
              className={cx(styles.handle, touchTarget)}
              data-handle=""
              draggable
              onDragEnd={() => {
                setDragging(undefined);
                setOver(undefined);
              }}
              onDragStart={(event) => {
                const row = rows.current.get(key);
                if (row) {
                  event.dataTransfer.setDragImage(row, 16, row.offsetHeight / 2);
                }
                event.dataTransfer.effectAllowed = 'move';
                setDragging(index);
              }}
              onKeyDown={(event) => {
                const by = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
                const to = index + by;
                if (by !== 0 && to >= 0 && to < items.length) {
                  event.preventDefault();
                  onMove(index, to);
                  refocus.current = to;
                }
              }}
              type="button"
            >
              <GripVerticalIcon aria-hidden />
            </button>
            {renderItem(item, index)}
          </div>
        );
      })}
    </div>
  );
}

export function AddRow({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className={styles.add} onClick={onClick} type="button">
      <PlusIcon aria-hidden />
      {children}
    </button>
  );
}
