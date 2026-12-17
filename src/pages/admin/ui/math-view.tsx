import { Popover } from '@base-ui/react/popover';
import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewWrapper } from '@tiptap/react';
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import temml from 'temml';
import { m } from '@/shared/i18n';

const styles = {
  block: css({
    '&[data-open]': { bg: 'bg.neutral.soft', borderRadius: 'lg' },
    '&[data-open] > [data-equation]': { bg: 'transparent', borderRadius: 'none' },
    display: 'flex',
    flexDirection: 'column',
  }),
  blockField: css({
    _placeholder: { color: 'text.neutral.subtle' },
    bg: 'transparent',
    color: 'text.neutral.strong',
    display: 'block',
    fieldSizing: 'content',
    outline: 'none',
    paddingBlockEnd: 'block.y',
    paddingBlockStart: 'xs',
    paddingInline: 'md',
    resize: 'none',
    textStyle: 'block.code',
    width: 'full',
  }),
  blockHead: css({
    alignItems: 'center',
    boxShadow: 'divider.top',
    display: 'flex',
    gap: 'sm',
    justifyContent: 'space-between',
    paddingBlockStart: 'sm',
    paddingInline: 'md',
  }),
  blockLabel: css({ color: 'text.neutral', textStyle: 'block.caption' }),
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
  hint: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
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
  popupHint: css({ paddingBlockStart: 'xs', paddingInline: 'control.inline.tiny' }),
};

function texOf(props: ReactNodeViewProps) {
  const value: unknown = props.node.attrs['tex'];
  return typeof value === 'string' ? value : '';
}

function rendered(tex: string, displayMode: boolean) {
  return { __html: temml.renderToString(tex, { displayMode, throwOnError: false }) };
}

function useMathEditing(props: ReactNodeViewProps, field: RefObject<HTMLTextAreaElement | null>) {
  const { editor, getPos, node, selected } = props;
  const display = node.type.name === 'mathBlock';
  const tex = texOf(props);
  const [editing, setEditing] = useState(false);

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
  }, [editor, field, selected, tex]);

  const fieldProps = {
    'aria-label': m.editor_math_source(),
    onBlur: () => setEditing(false),
    onChange: (event: { target: { value: string } }) =>
      props.updateAttributes({ tex: event.target.value }),
    onFocus: () => setEditing(true),
    onKeyDown: (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
      const done =
        event.key === 'Escape' ||
        (event.key === 'Enter' &&
          !event.nativeEvent.isComposing &&
          (!display || event.metaKey || event.ctrlKey));
      if (done) {
        event.preventDefault();
        leave();
      }
    },
    placeholder: 'TeX',
    ref: field,
    rows: 1,
    spellCheck: false,
    value: tex,
  };

  return { fieldProps, open: selected || editing, setEditing, tex };
}

function BlockMath(props: ReactNodeViewProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const { fieldProps, open, tex } = useMathEditing(props, field);
  return (
    <NodeViewWrapper className={styles.block} data-open={open ? '' : undefined}>
      {tex === '' ? (
        <div className={cx(styles.node, styles.empty)} data-equation="">
          {m.editor_math_empty()}
        </div>
      ) : (
        <div
          className={styles.node}
          dangerouslySetInnerHTML={rendered(tex, true)}
          data-equation=""
        />
      )}
      {open ? (
        <div contentEditable={false}>
          <div className={styles.blockHead}>
            <span className={styles.blockLabel}>TeX</span>
            <span className={styles.hint}>{m.editor_math_hint_block()}</span>
          </div>
          <textarea {...fieldProps} className={styles.blockField} />
        </div>
      ) : null}
    </NodeViewWrapper>
  );
}

function InlineMath(props: ReactNodeViewProps) {
  const anchor = useRef<HTMLElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const { fieldProps, open, setEditing, tex } = useMathEditing(props, field);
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
        <NodeViewWrapper as="span" className={cx(styles.node, styles.empty)} ref={anchor}>
          {m.editor_math_empty()}
        </NodeViewWrapper>
      ) : (
        <NodeViewWrapper
          as="span"
          className={styles.node}
          dangerouslySetInnerHTML={rendered(tex, false)}
          ref={anchor}
        />
      )}
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          anchor={anchor}
          className={css({ zIndex: 'popup' })}
          sideOffset={8}
        >
          <Popover.Popup className={styles.popup} finalFocus={false} initialFocus={false}>
            <textarea {...fieldProps} className={styles.field} />
            <p className={cx(styles.hint, styles.popupHint)}>{m.editor_math_hint_inline()}</p>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function MathView(props: ReactNodeViewProps) {
  return props.node.type.name === 'mathBlock' ? (
    <BlockMath {...props} />
  ) : (
    <InlineMath {...props} />
  );
}
