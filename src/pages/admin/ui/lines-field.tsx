import { useEffect, useRef } from 'react';
import { css, cva, cx } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import { m } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/button';
import { AddRow, SortableList } from '@/shared/ui/form';
import { control } from '@/shared/ui/form/surface';

const styles = {
  area: css({ fieldSizing: 'content', paddingBlock: 'sm', resize: 'none' }),
  body: css({ display: 'flex', flexDirection: 'column', gap: 'sm' }),
  foot: cva({
    base: { display: 'flex' },
    variants: { indent: { false: {}, true: { paddingInlineStart: 'sortable.handle' } } },
  }),
  row: css({ alignItems: 'center', display: 'flex', flex: '1', gap: 'xs', minWidth: 'zero' }),
  text: css({
    '&:has(textarea:focus)': { boxShadow: 'control.outline' },
    bg: 'bg.neutral.soft',
    borderRadius: 'field',
    color: 'text.neutral.strong',
    display: 'flex',
    flex: '1',
    minHeight: 'field',
    minWidth: 'zero',
    paddingInline: 'field.inline',
    textStyle: 'field',
    transitionDuration: 'fast',
    transitionProperty: 'box-shadow',
    transitionTimingFunction: 'out',
  }),
};

export function LinesField({
  label,
  lines,
  onChange,
}: {
  label: string;
  lines: string[];
  onChange: (lines: string[]) => void;
}) {
  const inputs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const focus = useRef<number>(undefined);
  useEffect(() => {
    if (focus.current !== undefined) {
      const input = inputs.current[focus.current];
      input?.focus();
      input?.setSelectionRange(input.value.length, input.value.length);
      focus.current = undefined;
    }
  }, [lines]);
  const replace = (at: number, count: number, added: string[], next?: number) => {
    focus.current = next;
    onChange([...lines.slice(0, at), ...added, ...lines.slice(at + count)]);
  };
  return (
    <div className={styles.body}>
      <SortableList
        handleLabel={(index) => m.editor_reorder({ label: lines[index] ?? '' })}
        itemKey={(_, index) => String(index)}
        items={lines}
        onMove={(from, to) => {
          const next = [...lines];
          const [moved] = next.splice(from, 1);
          if (moved !== undefined) {
            next.splice(to, 0, moved);
            onChange(next);
          }
        }}
        renderItem={(line, index) => (
          <div className={styles.row}>
            <div className={styles.text}>
              <textarea
                aria-label={label}
                className={cx(control, styles.area)}
                onChange={(event) => {
                  const parts = event.target.value.split(/\r?\n/);
                  replace(index, 1, parts, parts.length > 1 ? index + parts.length - 1 : undefined);
                }}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) {
                    return;
                  }
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    replace(index + 1, 0, [''], index + 1);
                  } else if (event.key === 'Backspace' && line === '') {
                    event.preventDefault();
                    replace(index, 1, [], Math.max(0, index - 1));
                  }
                }}
                ref={(node) => {
                  inputs.current[index] = node;
                }}
                rows={1}
                spellCheck={false}
                value={line}
              />
            </div>
            <IconButton aria-label={m.editor_line_delete()} onClick={() => replace(index, 1, [])}>
              <BinIcon aria-hidden />
            </IconButton>
          </div>
        )}
      />
      <div className={styles.foot({ indent: lines.length > 0 })}>
        <AddRow onClick={() => replace(lines.length, 0, [''], lines.length)}>
          {m.editor_line_add()}
        </AddRow>
      </div>
    </div>
  );
}
