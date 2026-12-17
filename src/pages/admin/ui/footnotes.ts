import type { Node as ProseNode } from '@tiptap/pm/model';
import { TextSelection } from '@tiptap/pm/state';
import type { Editor } from '@tiptap/react';

export function nextFootnoteLabel(doc: ProseNode) {
  let highest = 0;
  doc.descendants((node) => {
    const label: unknown = node.attrs['label'];
    if (
      (node.type.name === 'footnoteReference' || node.type.name === 'footnoteDefinition') &&
      typeof label === 'string'
    ) {
      highest = Math.max(highest, Number.parseInt(label, 10) || 0);
    }
  });
  return String(highest + 1);
}

export function insertFootnote(editor: Editor) {
  const label = nextFootnoteLabel(editor.state.doc);
  const { schema } = editor.state;
  const definition = schema.nodes['footnoteDefinition'];
  const paragraph = schema.nodes['paragraph'];
  if (!definition || !paragraph) {
    return;
  }
  editor
    .chain()
    .focus()
    .insertContent({ attrs: { label }, type: 'footnoteReference' })
    .command(({ tr }) => {
      const end = tr.doc.content.size;
      tr.insert(end, definition.create({ label }, paragraph.create()));
      tr.setSelection(TextSelection.create(tr.doc, end + 2));
      return true;
    })
    .scrollIntoView()
    .run();
}
