import { Popover } from '@base-ui/react/popover';
import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewWrapper } from '@tiptap/react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import temml from 'temml';
import { m } from '@/shared/i18n';
import { CodeField } from './code-field';
import { useDraftField } from './draft-field';

const styles = {
  block: css({
    '&.ProseMirror-selectednode': {
      outline: '2px solid {colors.bg.scheme.solid}',
      outlineOffset: 'focus',
    },
    borderRadius: 'md',
    cursor: 'pointer',
  }),
  blockField: css({ marginBlockStart: 'sm' }),
  empty: css({ color: 'text.neutral.subtle', fontStyle: 'italic' }),
  field: css({
    minHeight: 'control',
    minWidth: '[4ch]',
    paddingBlock: 'sm',
    paddingInline: 'control.inline.tiny',
  }),
  fieldBox: css({
    bg: 'bg.neutral.soft',
    borderRadius: 'field',
    maxHeight: 'picker.list',
    overflowY: 'auto',
    scrollbarWidth: 'none',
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
    borderRadius: 'panel',
    boxShadow: 'popup',
    maxWidth: 'picker.wide',
    outline: 'none',
    padding: 'xs',
    transformOrigin: 'var(--transform-origin)',
    transitionDuration: 'fast',
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: 'out',
    width: 'max',
  }),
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

  const draft = useDraftField(tex, (next) => props.updateAttributes({ tex: next }));
  const fieldProps = {
    'aria-label': m.editor_math_source(),
    onBlur: () => {
      draft.onBlur();
      setEditing(false);
    },
    onChange: draft.onChange,
    onFocus: () => {
      draft.onFocus();
      setEditing(true);
    },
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
    value: draft.value,
  };

  return { fieldProps, open: selected || editing, setEditing, tex };
}

function SourcePopup({
  anchor,
  children,
  fieldProps,
  open,
  setEditing,
}: {
  anchor: RefObject<HTMLElement | null>;
  children: ReactNode;
  fieldProps: ReturnType<typeof useMathEditing>['fieldProps'];
  open: boolean;
  setEditing: (editing: boolean) => void;
}) {
  return (
    <Popover.Root
      onOpenChange={(next) => {
        if (!next) {
          setEditing(false);
        }
      }}
      open={open}
    >
      {children}
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          anchor={anchor}
          className={css({ zIndex: 'popup' })}
          sideOffset={8}
        >
          <Popover.Popup className={styles.popup} finalFocus={false} initialFocus={false}>
            <div className={styles.fieldBox}>
              <CodeField {...fieldProps} className={styles.field} language="latex" />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function BlockMath(props: ReactNodeViewProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const { fieldProps, open, tex } = useMathEditing(props, field);
  return (
    <NodeViewWrapper className={styles.block}>
      {tex === '' ? (
        <div className={styles.empty} data-equation="">
          {m.editor_math_empty()}
        </div>
      ) : (
        <div dangerouslySetInnerHTML={rendered(tex, true)} data-equation="" />
      )}
      {open ? (
        <div className={cx(styles.fieldBox, styles.blockField)} contentEditable={false}>
          <CodeField {...fieldProps} className={styles.field} language="latex" />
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
    <SourcePopup anchor={anchor} fieldProps={fieldProps} open={open} setEditing={setEditing}>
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
    </SourcePopup>
  );
}

export function MathView(props: ReactNodeViewProps) {
  return props.node.type.name === 'mathBlock' ? (
    <BlockMath {...props} />
  ) : (
    <InlineMath {...props} />
  );
}
