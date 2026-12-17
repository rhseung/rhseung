import { Popover } from '@base-ui/react/popover';
import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewWrapper } from '@tiptap/react';
import { useEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import temml from 'temml';
import { m } from '@/shared/i18n';

const styles = {
  empty: css({ color: 'text.neutral.subtle', fontStyle: 'italic' }),
  field: css({
    _placeholder: { color: 'text.neutral.subtle' },
    bg: 'bg.neutral.soft',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    display: 'block',
    fieldSizing: 'content',
    maxHeight: 'picker.list',
    minHeight: 'control',
    outline: 'none',
    paddingBlock: 'sm',
    paddingInline: 'control.inline.tiny',
    resize: 'none',
    textStyle: 'block.code',
    width: 'full',
  }),
  hint: css({
    color: 'text.neutral',
    paddingBlockStart: 'xs',
    paddingInline: 'control.inline.tiny',
    textStyle: 'meta.c1',
  }),
  node: css({
    '&.ProseMirror-selectednode': {
      outline: '2px solid {colors.bg.scheme.solid}',
      outlineOffset: 'focus',
    },
    borderRadius: 'xs',
    cursor: 'pointer',
  }),
  popup: css({
    _ending: { opacity: 'hidden', transform: 'scale(0.96)' },
    _starting: { opacity: 'hidden', transform: 'scale(0.96)' },
    bg: 'bg.surface',
    borderRadius: 'lg',
    boxShadow: 'popup',
    outline: 'none',
    padding: 'xs',
    transformOrigin: 'var(--transform-origin)',
    transitionDuration: 'fast',
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: 'out',
    width: 'picker.wide',
  }),
};

function texOf(props: ReactNodeViewProps) {
  const value: unknown = props.node.attrs['tex'];
  return typeof value === 'string' ? value : '';
}

export function MathView(props: ReactNodeViewProps) {
  const { editor, getPos, node, selected, updateAttributes } = props;
  const display = node.type.name === 'mathBlock';
  const tex = texOf(props);
  const anchor = useRef<HTMLElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [editing, setEditing] = useState(false);
  const open = selected || editing;

  const leave = () => {
    setEditing(false);
    const pos = getPos();
    if (pos !== undefined) {
      editor
        .chain()
        .focus()
        .setTextSelection(pos + node.nodeSize)
        .run();
    }
  };

  useEffect(() => {
    if (!selected) {
      return undefined;
    }
    const pending = tex === '' ? setTimeout(() => field.current?.focus(), 50) : undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !event.isComposing && editor.view.hasFocus()) {
        event.preventDefault();
        event.stopPropagation();
        field.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(pending);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [editor, selected, tex]);

  return (
    <Popover.Root
      onOpenChange={(next) => {
        if (!next) {
          setEditing(false);
        }
      }}
      open={open}
    >
      {tex === '' ? (
        <NodeViewWrapper
          as={display ? 'div' : 'span'}
          className={cx(styles.node, styles.empty)}
          data-equation={display ? '' : undefined}
          ref={anchor}
        >
          {m.editor_math_empty()}
        </NodeViewWrapper>
      ) : (
        <NodeViewWrapper
          as={display ? 'div' : 'span'}
          className={styles.node}
          dangerouslySetInnerHTML={{
            __html: temml.renderToString(tex, { displayMode: display, throwOnError: false }),
          }}
          data-equation={display ? '' : undefined}
          ref={anchor}
        />
      )}
      <Popover.Portal>
        <Popover.Positioner
          align={display ? 'center' : 'start'}
          anchor={anchor}
          className={css({ zIndex: 'popup' })}
          sideOffset={8}
        >
          <Popover.Popup className={styles.popup} finalFocus={false} initialFocus={false}>
            <textarea
              aria-label={m.editor_math_source()}
              className={styles.field}
              onBlur={() => setEditing(false)}
              onChange={(event) => updateAttributes({ tex: event.target.value })}
              onFocus={() => setEditing(true)}
              onKeyDown={(event) => {
                const done =
                  event.key === 'Escape' ||
                  (event.key === 'Enter' &&
                    !event.nativeEvent.isComposing &&
                    (!display || event.metaKey || event.ctrlKey));
                if (done) {
                  event.preventDefault();
                  leave();
                }
              }}
              placeholder="TeX"
              ref={field}
              rows={1}
              spellCheck={false}
              value={tex}
            />
            <p className={styles.hint}>
              {display ? m.editor_math_hint_block() : m.editor_math_hint_inline()}
            </p>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
