import type { Mark, Node } from '@tiptap/pm/model';

function attributes({ attrs, type }: Mark | Node) {
  return Object.entries(attrs)
    .filter(([key, value]) => value !== type.spec.attrs?.[key]?.default)
    .map(([key, value]) => ` ${key}=${JSON.stringify(value)}`)
    .join('');
}

function marked(text: string, mark: Mark) {
  switch (mark.type.name) {
    case 'bold': {
      return `**${text}**`;
    }
    case 'code': {
      return `\`${text}\``;
    }
    case 'link': {
      return `[${text}](${String(mark.attrs['href'])})`;
    }
    default: {
      return `<${mark.type.name}${attributes(mark)}>${text}</${mark.type.name}>`;
    }
  }
}

function inline(node: Node) {
  const text = node.isText ? (node.text ?? '') : `<${node.type.name}${attributes(node)} />`;
  return node.marks.reduce(marked, text);
}

function indent(text: string, first = '  ') {
  return text
    .split('\n')
    .map((line, index) => (line ? `${index === 0 ? first : '  '}${line}` : line))
    .join('\n');
}

function block(node: Node): string {
  if (node.isLeaf) {
    return `<${node.type.name}${attributes(node)} />`;
  }
  switch (node.type.name) {
    case 'codeBlock': {
      const { file, language } = node.attrs;
      const info = [language, file].filter(Boolean).join(' ');
      return `\`\`\`${info}\n${node.textContent}\n\`\`\``;
    }
    case 'heading': {
      return `${'#'.repeat(Number(node.attrs['level']))} ${node.children.map(inline).join('')}`;
    }
    case 'listItem': {
      return indent(node.children.map(block).join('\n'), '- ');
    }
    case 'paragraph': {
      return node.children.map(inline).join('');
    }
    default: {
      const inner = node.inlineContent
        ? node.children.map(inline).join('')
        : node.children.map(block).join('\n');
      return `<${node.type.name}${attributes(node)}>\n${indent(inner)}\n</${node.type.name}>`;
    }
  }
}

export function documentText(document: Node) {
  return `${document.children.map(block).join('\n\n')}\n`;
}
