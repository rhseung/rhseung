import type { AnyExtension, Attribute } from '@tiptap/core';
import { Mark, mergeAttributes, Node } from '@tiptap/core';
import { Code } from '@tiptap/extension-code';
import { CodeBlock } from '@tiptap/extension-code-block';
import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details';
import { Document } from '@tiptap/extension-document';
import { Highlight } from '@tiptap/extension-highlight';
import { Image } from '@tiptap/extension-image';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { StarterKit } from '@tiptap/starter-kit';
import { calloutTones, figureAligns } from './attributes';

function attribute(name: string, fallback: boolean | null | number | string = null): Attribute {
  return {
    default: fallback,
    parseHTML: (element: HTMLElement) => element.getAttribute(`data-${name}`) ?? fallback,
    renderHTML: (attributes) => {
      const value: unknown = attributes[name];
      return value === null || value === undefined ? {} : { [`data-${name}`]: String(value) };
    },
  };
}

function attributesOf(names: Partial<Record<string, boolean | null | string>>) {
  return () =>
    Object.fromEntries(
      Object.entries(names).map(([key, fallback]) => [key, attribute(key, fallback)]),
    );
}

function block(
  name: string,
  content: string,
  attributes: Partial<Record<string, null | string>> = {},
  group = 'block',
) {
  return Node.create({
    addAttributes: attributesOf(attributes),
    content,
    defining: true,
    group,
    name,
    parseHTML: () => [{ tag: `div[data-type="${name}"]` }],
    renderHTML: ({ HTMLAttributes }) => [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': name }),
      0,
    ],
  });
}

function atom(name: string, attributes: string[], kind: 'block' | 'inline' | 'item') {
  const inline = kind === 'inline';
  return Node.create({
    addAttributes: attributesOf(Object.fromEntries(attributes.map((key) => [key, '']))),
    atom: true,
    group: kind === 'item' ? '' : kind,
    inline,
    name,
    parseHTML: () => [{ tag: `${inline ? 'span' : 'div'}[data-type="${name}"]` }],
    renderHTML: ({ HTMLAttributes }) => [
      inline ? 'span' : 'div',
      mergeAttributes(HTMLAttributes, { 'data-type': name }),
    ],
    selectable: true,
  });
}

function mark(name: string, tag: string, attributes: string[] = [], selector = tag) {
  return Mark.create({
    addAttributes: attributesOf(Object.fromEntries(attributes.map((key) => [key, null]))),
    name,
    parseHTML: () => [{ tag: selector }],
    renderHTML: ({ HTMLAttributes }) => [tag, HTMLAttributes, 0],
  });
}

export const documentExtensions: AnyExtension[] = [
  StarterKit.configure({
    code: false,
    codeBlock: false,
    document: false,
    link: { autolink: true, openOnClick: false },
    underline: false,
  }),
  Document.extend({ content: 'block+ footnoteDefinition*' }),
  Code.extend({ excludes: '' }),
  CodeBlock.extend({
    addAttributes() {
      return { ...this.parent?.(), file: attribute('file', '') };
    },
  }),
  Image.configure({ inline: true }),
  Table.configure({ resizable: false }),
  TableRow,
  TableHeader.extend({
    addAttributes() {
      return { ...this.parent?.(), align: attribute('align') };
    },
  }),
  TableCell.extend({
    addAttributes() {
      return { ...this.parent?.(), align: attribute('align') };
    },
  }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Details,
  DetailsSummary,
  DetailsContent,
  Highlight.extend({
    addAttributes() {
      return {
        color: {
          default: null,
          parseHTML: (element: HTMLElement) => element.getAttribute('data-hue'),
          renderHTML: (attributes) => {
            const value: unknown = attributes['color'];
            return typeof value === 'string' ? { 'data-hue': value } : {};
          },
        },
      };
    },
  }).configure({ multicolor: true }),
  Subscript,
  Superscript,
  mark('abbr', 'abbr', ['title']),
  mark('kbd', 'kbd'),
  mark('color', 'span', ['hue'], 'span[data-hue]'),
  block('callout', 'block+', { title: null, tone: calloutTones[0] }),
  block('figure', 'block+', { align: figureAligns[0], caption: null }),
  block('steps', 'step+'),
  block('step', 'block+', { title: '' }, ''),
  block('stats', 'stat+'),
  atom('stat', ['label', 'value'], 'item'),
  block('footnoteDefinition', 'paragraph+', { label: '' }, ''),
  atom('footnoteReference', ['label'], 'inline'),
  atom('mathBlock', ['tex'], 'block'),
  atom('mathInline', ['tex'], 'inline'),
  atom('keys', ['keys', 'os'], 'inline'),
  atom('noteLink', ['slug'], 'inline'),
];
