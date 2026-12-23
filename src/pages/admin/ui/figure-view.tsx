import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { useDraftField } from './draft-field';

const styles = {
  caption: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'transparent',
    color: 'text.neutral',
    outline: 'none',
    textStyle: 'block.dense',
    width: 'full',
  }),
  figure: css({
    '&[data-align=center]': { '& input': { textAlign: 'center' }, textAlign: 'center' },
    '&[data-align=left]': { float: 'left', marginInlineEnd: 'lg', maxWidth: '1/2' },
    '&[data-align=right]': { float: 'right', marginInlineStart: 'lg', maxWidth: '1/2' },
    '&[data-align=wide] img': { width: 'full' },
    '& p': { marginBlock: 'none' },
    '& p > .ProseMirror-trailingBreak': { display: 'none' },
    '& p > [data-resize-container]': { verticalAlign: 'top' },
    display: 'flex',
    flexDirection: 'column',
    gap: 'sm',
  }),
};

export function FigureView(props: ReactNodeViewProps) {
  const caption: unknown = props.node.attrs['caption'];
  const align: unknown = props.node.attrs['align'];
  const captionField = useDraftField(typeof caption === 'string' ? caption : '', (next) =>
    props.updateAttributes({ caption: next || null }),
  );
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
        {...captionField}
        placeholder={m.editor_caption()}
        spellCheck={false}
      />
    </NodeViewWrapper>
  );
}
