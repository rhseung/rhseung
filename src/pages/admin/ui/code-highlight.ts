import { Extension } from '@tiptap/core';
import type { Node as ProseNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { CodeToken } from '@/shared/lib/markdown/code';
import { codeTokens } from '@/shared/lib/markdown/code';

const key = new PluginKey<DecorationSet>('code-highlight');
const cacheLimit = 200;

function decorationsFor(lines: CodeToken[][], start: number) {
  const found: Decoration[] = [];
  let offset = start + 1;
  for (const tokens of lines) {
    for (const { role, text } of tokens) {
      if (role && text) {
        found.push(Decoration.inline(offset, offset + text.length, { 'data-token': role }));
      }
      offset += text.length;
    }
    offset += 1;
  }
  return found;
}

function blockKey(node: ProseNode) {
  const language: unknown = node.attrs['language'];
  return { code: node.textContent, language: typeof language === 'string' ? language : '' };
}

function highlightPlugin() {
  const cache = new Map<string, CodeToken[][]>();
  const pending = new Set<string>();
  let view: EditorView | undefined;

  const request = (id: string, code: string, language: string) => {
    if (pending.has(id)) {
      return;
    }
    pending.add(id);
    void codeTokens(code, language).then((lines) => {
      pending.delete(id);
      if (cache.size > cacheLimit) {
        cache.clear();
      }
      cache.set(id, lines);
      if (view && !view.isDestroyed) {
        view.dispatch(view.state.tr.setMeta(key, true));
      }
    });
  };

  const refresh = (doc: ProseNode, previous: DecorationSet) => {
    let set = previous;
    doc.descendants((node, pos) => {
      if (node.type.name !== 'codeBlock') {
        return true;
      }
      const { code, language } = blockKey(node);
      const range = set.find(pos, pos + node.nodeSize);
      if (!language) {
        set = set.remove(range);
        return false;
      }
      const id = `${language}\u0000${code}`;
      const lines = cache.get(id);
      if (lines) {
        set = set.remove(range).add(doc, decorationsFor(lines, pos));
      } else {
        request(id, code, language);
      }
      return false;
    });
    return set;
  };

  return new Plugin<DecorationSet>({
    key,
    props: { decorations: (state) => key.getState(state) },
    state: {
      apply: (transaction, previous) =>
        transaction.docChanged || transaction.getMeta(key)
          ? refresh(transaction.doc, previous.map(transaction.mapping, transaction.doc))
          : previous,
      init: (_, state) => refresh(state.doc, DecorationSet.empty),
    },
    view: (editorView) => {
      view = editorView;
      return {
        destroy: () => {
          view = undefined;
        },
      };
    },
  });
}

export const CodeHighlight = Extension.create({
  addProseMirrorPlugins: () => [highlightPlugin()],
  name: 'codeHighlight',
});
