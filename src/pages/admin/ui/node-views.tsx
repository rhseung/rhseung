import type { AnyExtension } from '@tiptap/core';
import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import type { Root } from 'hast';
import type { ComponentType } from 'react';
import { createContext, useContext, useState } from 'react';
import { css } from 'styled-system/css';
import { footnoteTree } from '@/shared/lib/document';
import { documentExtensions } from '@/shared/lib/document/schema';
import { FootnotePreview, Keys } from '@/shared/ui/markdown';
import { CalloutView } from './callout-view';
import { CodeBlockView } from './code-block-view';
import { CodeHighlight } from './code-highlight';
import { FigureView } from './figure-view';
import { FootnoteLabels } from './footnote-labels';
import { footnoteDefinition, goToFootnote } from './footnotes';
import { LinkFavicons } from './link-favicons';
import { MathView } from './math-view';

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

const footnote = css({
  color: 'text.scheme',
  cursor: 'pointer',
  paddingInline: 'segment.gap',
  textStyle: 'caption.c2',
});

function FootnoteView(props: ReactNodeViewProps) {
  const label = attr(props, 'label');
  const [note, setNote] = useState<Root>();
  const preview = (open: boolean) => {
    const definition = open ? footnoteDefinition(props.editor.getJSON(), label) : undefined;
    if (definition) {
      void footnoteTree(definition).then(setNote);
    }
  };
  return (
    <NodeViewWrapper
      as="sup"
      className={`${selected} ${footnote}`}
      onClick={() => goToFootnote(props.editor, label)}
    >
      <FootnotePreview note={note} onOpenChange={preview} trigger={<span>{label}</span>} />
    </NodeViewWrapper>
  );
}

const views: Partial<Record<string, ComponentType<ReactNodeViewProps>>> = {
  callout: CalloutView,
  codeBlock: CodeBlockView,
  figure: FigureView,
  footnoteReference: FootnoteView,
  keys: KeysView,
  mathBlock: MathView,
  mathInline: MathView,
  noteLink: NoteLinkView,
};

function editable(extension: AnyExtension): AnyExtension {
  if (extension.name === 'image') {
    return extension.configure({
      inline: true,
      resize: {
        alwaysPreserveAspectRatio: true,
        directions: ['bottom-right'],
        enabled: true,
        minWidth: 120,
      },
    });
  }
  return extension;
}

export const editorExtensions: AnyExtension[] = [
  CodeHighlight,
  FootnoteLabels,
  LinkFavicons,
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
