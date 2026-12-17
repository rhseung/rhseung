import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';

const styles = {
  caption: css({
    _placeholder: { color: 'text.neutral.subtle' },
    bg: 'transparent',
    color: 'text.neutral',
    marginBlockStart: 'sm',
    outline: 'none',
    textAlign: 'center',
    textStyle: 'meta.c1',
    width: 'full',
  }),
  figure: css({
    '&[data-align=left]': { float: 'left', marginInlineEnd: 'lg', maxWidth: '1/2' },
    '&[data-align=right]': { float: 'right', marginInlineStart: 'lg', maxWidth: '1/2' },
    display: 'flex',
    flexDirection: 'column',
  }),
};

export function FigureView(props: ReactNodeViewProps) {
  const caption: unknown = props.node.attrs['caption'];
  const align: unknown = props.node.attrs['align'];
  return (
    <NodeViewWrapper
      as="figure"
      className={styles.figure}
      data-align={typeof align === 'string' ? align : 'center'}
    >
      <NodeViewContent />
      <input
        aria-label={m.editor_caption()}
        autoComplete="off"
        className={styles.caption}
        contentEditable={false}
        onChange={(event) => props.updateAttributes({ caption: event.target.value || null })}
        placeholder={m.editor_caption()}
        spellCheck={false}
        value={typeof caption === 'string' ? caption : ''}
      />
    </NodeViewWrapper>
  );
}
