import { useState } from 'react';
import { css } from 'styled-system/css';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import PenIcon from '~icons/keyline-icons/pen';
import PlusIcon from '~icons/keyline-icons/plus';
import XIcon from '~icons/keyline-icons/x';
import type { ContentLink } from '@/shared/db';
import { m } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/button';
import { Menu } from '@/shared/ui/menu';
import type { TaxonomyItem } from '../model/taxonomy';
import { TaxonomyDialog } from './taxonomy-dialog';

const styles = {
  add: css({
    _hover: { color: 'text.neutral.strong' },
    '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    alignSelf: 'flex-start',
    color: 'text.neutral',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'xs',
    marginBlockStart: 'xs',
    paddingBlock: 'toc.item',
    textStyle: 'block.toc',
  }),
  head: css({ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }),
  item: css({ display: 'flex', flexDirection: 'column', gap: 'segment.gap' }),
  kind: css({
    _hover: { color: 'text.neutral.strong' },
    '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'xs',
    textStyle: 'block.toc',
  }),
  label: css({
    color: 'text.neutral.strong',
    fontWeight: 'semibold',
    marginBlockEnd: 'xs',
    textStyle: 'block.toc',
  }),
  list: css({ display: 'flex', flexDirection: 'column', gap: 'md' }),
  root: css({ display: 'flex', flexDirection: 'column' }),
  url: css({
    _placeholder: { color: 'text.placeholder' },
    '&[aria-invalid=true]': { color: 'text.danger' },
    bg: 'bg.neutral.soft',
    borderRadius: 'sm',
    color: 'text.neutral.strong',
    height: 'control.tiny',
    outline: 'none',
    paddingInline: 'sm',
    textStyle: 'block.toc',
    width: 'full',
  }),
};

function validUrl(url: string) {
  return url === '' || /^https?:\/\/\S+$/.test(url) || url.startsWith('/');
}

export function LinksField({
  kinds,
  links,
  onChange,
  taxonomy,
}: {
  kinds: { label: string; slug: string }[];
  links: ContentLink[];
  onChange: (links: ContentLink[]) => void;
  taxonomy: TaxonomyItem[];
}) {
  const [editing, setEditing] = useState(false);
  const replace = (index: number, patch: Partial<ContentLink>) =>
    onChange(links.map((link, at) => (at === index ? { ...link, ...patch } : link)));
  return (
    <section className={styles.root}>
      <span className={styles.label}>{m.editor_links()}</span>
      <div className={styles.list}>
        {links.map((link, index) => (
          <div className={styles.item} key={index}>
            <div className={styles.head}>
              <Menu.Root>
                <Menu.Trigger className={styles.kind}>
                  {kinds.find((kind) => kind.slug === link.kind)?.label ?? link.kind}
                  <ChevronDownIcon aria-hidden />
                </Menu.Trigger>
                <Menu.Popup>
                  {kinds.map((kind) => (
                    <Menu.Item key={kind.slug} onClick={() => replace(index, { kind: kind.slug })}>
                      {kind.label}
                    </Menu.Item>
                  ))}
                  <Menu.Separator />
                  <Menu.Item onClick={() => setEditing(true)}>
                    <PenIcon aria-hidden />
                    {m.editor_taxonomy_link_kinds()}
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Root>
              <IconButton
                aria-label={m.editor_link_delete()}
                onClick={() => onChange(links.filter((_, at) => at !== index))}
                size="tiny"
              >
                <XIcon aria-hidden />
              </IconButton>
            </div>
            <input
              aria-invalid={!validUrl(link.url)}
              aria-label={m.editor_link_url()}
              autoComplete="off"
              className={styles.url}
              onChange={(event) => replace(index, { url: event.target.value.trim() })}
              placeholder="https://"
              spellCheck={false}
              type="url"
              value={link.url}
            />
          </div>
        ))}
      </div>
      <button
        className={styles.add}
        onClick={() => onChange([...links, { kind: kinds[0]?.slug ?? 'site', url: '' }])}
        type="button"
      >
        <PlusIcon aria-hidden />
        {m.editor_link_add()}
      </button>
      <TaxonomyDialog items={taxonomy} kind="linkKinds" onOpenChange={setEditing} open={editing} />
    </section>
  );
}
