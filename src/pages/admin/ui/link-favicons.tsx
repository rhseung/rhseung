import { Extension } from '@tiptap/core';
import type { Node as ProseNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { Root } from 'react-dom/client';
import { createRoot } from 'react-dom/client';
import ArrowUpRightIcon from '~icons/keyline-icons/arrow-up-right';
import { faviconHost, faviconPath } from '@/shared/lib/favicon';
import { externalArrow, favicon } from '@/shared/ui/markdown';

const key = new PluginKey<DecorationSet>('link-favicons');
const missingHosts = new Set<string>();
const arrowRoots = new WeakMap<Node, Root>();

function hrefAt(node: ProseNode | null | undefined) {
  const link = node?.marks.find((mark) => mark.type.name === 'link');
  const href: unknown = link?.attrs['href'];
  return typeof href === 'string' ? href : undefined;
}

function icon(host: string, view: EditorView) {
  const image = document.createElement('img');
  image.alt = '';
  image.ariaHidden = 'true';
  image.className = favicon;
  image.dataset['favicon'] = '';
  image.onerror = () => {
    missingHosts.add(host);
    if (!view.isDestroyed) {
      view.dispatch(view.state.tr.setMeta(key, true));
    }
  };
  image.src = faviconPath(host);
  return image;
}

function arrow() {
  const span = document.createElement('span');
  span.ariaHidden = 'true';
  const root = createRoot(span);
  root.render(<ArrowUpRightIcon className={externalArrow} />);
  arrowRoots.set(span, root);
  return span;
}

function decorate(doc: ProseNode) {
  const found: Decoration[] = [];
  doc.descendants((node, pos, parent, index) => {
    if (!node.isText) {
      return true;
    }
    const href = hrefAt(node);
    const host = faviconHost(href);
    if (!host) {
      return false;
    }
    if (!missingHosts.has(host) && hrefAt(parent?.maybeChild(index - 1)) !== href) {
      found.push(
        Decoration.widget(pos, (view) => icon(host, view), {
          ignoreSelection: true,
          key: `${host}:${String(pos)}`,
          marks: node.marks,
          side: 1,
        }),
      );
    }
    if (missingHosts.has(host) && hrefAt(parent?.maybeChild(index + 1)) !== href) {
      found.push(
        Decoration.widget(pos + node.nodeSize, arrow, {
          destroy: (span) => queueMicrotask(() => arrowRoots.get(span)?.unmount()),
          ignoreSelection: true,
          key: `${host}:end:${String(pos)}`,
          marks: node.marks,
          side: -1,
        }),
      );
    }
    return false;
  });
  return DecorationSet.create(doc, found);
}

export const LinkFavicons = Extension.create({
  addProseMirrorPlugins: () => [
    new Plugin<DecorationSet>({
      key,
      props: { decorations: (state) => key.getState(state) },
      state: {
        apply: (tr, previous: DecorationSet) =>
          tr.docChanged || tr.getMeta(key) === true ? decorate(tr.doc) : previous,
        init: (_, state) => decorate(state.doc),
      },
    }),
  ],
  name: 'linkFavicons',
});
