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

export function footnoteTextEnd(doc: ProseNode, label: string) {
  let end: number | undefined;
  doc.forEach((node, offset) => {
    if (
      end === undefined &&
      node.type.name === 'footnoteDefinition' &&
      node.attrs['label'] === label
    ) {
      end = offset + node.nodeSize - 2;
    }
  });
  return end;
}

export function goToFootnote(editor: Editor, label: string) {
  const end = footnoteTextEnd(editor.state.doc, label);
  if (end !== undefined) {
    editor.chain().focus().setTextSelection(end).scrollIntoView().run();
  }
}

export function footnoteReferenceEnd(doc: ProseNode, label: string) {
  let end: number | undefined;
  doc.descendants((node, pos) => {
    if (end !== undefined) {
      return false;
    }
    if (node.type.name === 'footnoteReference' && node.attrs['label'] === label) {
      end = pos + node.nodeSize;
    }
    return true;
  });
  return end;
}

export function footnoteText(doc: ProseNode, label: string) {
  let found = '';
  doc.forEach((node) => {
    if (!found && node.type.name === 'footnoteDefinition' && node.attrs['label'] === label) {
      found = node.textContent;
    }
  });
  return found;
}
