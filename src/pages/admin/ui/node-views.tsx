import type { AnyExtension } from '@tiptap/core';
import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { ComponentType } from 'react';
import { createContext, useContext } from 'react';
import { css } from 'styled-system/css';
import temml from 'temml';
import { documentExtensions } from '@/shared/lib/document/schema';
import { Keys } from '@/shared/ui/markdown';
import { CodeBlockView } from './code-block-view';
import { CodeHighlight } from './code-highlight';
import { FigureView } from './figure-view';

function attr(props: ReactNodeViewProps, name: string) {
  const value: unknown = props.node.attrs[name];
  return typeof value === 'string' ? value : '';
}

const selected = css({
  '&.ProseMirror-selectednode': {
    outline: '2px solid {colors.bg.scheme.solid}',
    outlineOffset: 'focus',
  },
  borderRadius: 'xs',
});

function MathView(props: ReactNodeViewProps) {
  const display = props.node.type.name === 'mathBlock';
  const html = temml.renderToString(attr(props, 'tex'), {
    displayMode: display,
    throwOnError: false,
  });
  return (
    <NodeViewWrapper
      as={display ? 'div' : 'span'}
      className={selected}
      dangerouslySetInnerHTML={{ __html: html }}
      data-equation={display ? '' : undefined}
    />
  );
}

function KeysView(props: ReactNodeViewProps) {
  return (
    <NodeViewWrapper as="span" className={selected}>
      <Keys
        keys={attr(props, 'keys')}
        {...(attr(props, 'os') ? { os: attr(props, 'os') } : null)}
      />
    </NodeViewWrapper>
  );
}

const linkLike = css({
  color: 'text.neutral.strong',
  textDecorationColor: 'text.neutral/40',
  textDecorationLine: 'underline',
  textDecorationThickness: '[0.075em]',
  textUnderlineOffset: '[0.2em]',
});

export const NoteTitles = createContext<ReadonlyMap<string, string>>(new Map());

function NoteLinkView(props: ReactNodeViewProps) {
  const slug = attr(props, 'slug');
  const title = useContext(NoteTitles).get(slug);
  return (
    <NodeViewWrapper
      as="span"
      className={`${selected} ${linkLike}`}
      data-missing={title ? undefined : ''}
    >
      {title ?? slug}
    </NodeViewWrapper>
  );
}

function FootnoteView(props: ReactNodeViewProps) {
  return (
    <NodeViewWrapper as="sup" className={selected}>
      [{attr(props, 'label')}]
    </NodeViewWrapper>
  );
}

const statStyle = css({ display: 'flex', flexDirection: 'column', gap: 'xs' });

function StatView(props: ReactNodeViewProps) {
  return (
    <NodeViewWrapper className={`${selected} ${statStyle}`} data-stat="">
      <b>{attr(props, 'value')}</b>
      <span>{attr(props, 'label')}</span>
    </NodeViewWrapper>
  );
}

const views: Partial<Record<string, ComponentType<ReactNodeViewProps>>> = {
  codeBlock: CodeBlockView,
  figure: FigureView,
  footnoteReference: FootnoteView,
  keys: KeysView,
  mathBlock: MathView,
  mathInline: MathView,
  noteLink: NoteLinkView,
  stat: StatView,
};

function editable(extension: AnyExtension): AnyExtension {
  if (extension.name === 'image') {
    return extension.configure({
      inline: true,
      resize: {
        alwaysPreserveAspectRatio: true,
        directions: ['left', 'right'],
        enabled: true,
        minWidth: 120,
      },
    });
  }
  return extension;
}

export const editorExtensions: AnyExtension[] = [
  CodeHighlight,
  ...documentExtensions.map(editable).map((extension) => {
    const view = views[extension.name];
    return view
      ? extension.extend({
          addNodeView() {
            return ReactNodeViewRenderer(view);
          },
        })
      : extension;
  }),
];
