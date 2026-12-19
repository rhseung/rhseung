import { Extension } from '@tiptap/core';
import type { Node as ProseNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { faviconHost, faviconPath } from '@/shared/lib/favicon';
import { favicon } from '@/shared/ui/markdown';

const key = new PluginKey<DecorationSet>('link-favicons');

function hrefAt(node: ProseNode | null | undefined) {
  const link = node?.marks.find((mark) => mark.type.name === 'link');
  const href: unknown = link?.attrs['href'];
  return typeof href === 'string' ? href : undefined;
}

function icon(host: string) {
  const object = document.createElement('object');
  object.ariaHidden = 'true';
  object.className = favicon;
  object.data = faviconPath(host);
  object.tabIndex = -1;
  object.type = 'image/png';
  return object;
}

function decorate(doc: ProseNode) {
  const found: Decoration[] = [];
  doc.descendants((node, pos, parent, index) => {
    if (!node.isText) {
      return true;
    }
    const href = hrefAt(node);
    const host = faviconHost(href);
    if (host && hrefAt(parent?.maybeChild(index - 1)) !== href) {
      found.push(
        Decoration.widget(pos, () => icon(host), {
          ignoreSelection: true,
          key: `${host}:${String(pos)}`,
          marks: node.marks,
          side: 1,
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
        apply: (tr, previous: DecorationSet) => (tr.docChanged ? decorate(tr.doc) : previous),
        init: (_, state) => decorate(state.doc),
      },
    }),
  ],
  name: 'linkFavicons',
});
