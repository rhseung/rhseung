import { Extension } from '@tiptap/core';
import type { Node as ProseNode } from '@tiptap/pm/model';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { footnoteReferenceEnd } from './footnotes';

const key = new PluginKey<DecorationSet>('footnote-labels');

const label = css({
  _hover: { color: 'text.scheme' },
  bg: 'transparent',
  color: 'text.neutral',
  cursor: 'pointer',
  flex: 'none',
  font: 'inherit',
  fontVariantNumeric: 'tabular-nums',
});

function backButton(view: EditorView, text: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = label;
  button.contentEditable = 'false';
  button.textContent = `${text}.`;
  button.title = m.editor_footnote_back();
  button.addEventListener('mousedown', (event) => {
    event.preventDefault();
    const end = footnoteReferenceEnd(view.state.doc, text);
    if (end !== undefined) {
      view.dispatch(
        view.state.tr.setSelection(TextSelection.create(view.state.doc, end)).scrollIntoView(),
      );
      view.focus();
    }
  });
  return button;
}

function decorate(doc: ProseNode) {
  const found: Decoration[] = [];
  doc.forEach((node, offset) => {
    const text: unknown = node.attrs['label'];
    if (node.type.name === 'footnoteDefinition' && typeof text === 'string') {
      found.push(
        Decoration.widget(offset + 1, (view) => backButton(view, text), {
          ignoreSelection: true,
          key: `footnote:${text}`,
          side: -1,
        }),
      );
    }
  });
  return DecorationSet.create(doc, found);
}

export const FootnoteLabels = Extension.create({
  addProseMirrorPlugins: () => [
    new Plugin<DecorationSet>({
      key,
      props: { decorations: (state) => key.getState(state) },
      state: {
        apply: (tr, previous: DecorationSet) => (tr.docChanged ? decorate(tr.doc) : previous),
        init: (_, state) => decorate(state.doc),
      },
    }),
  ],
  name: 'footnoteLabels',
});
