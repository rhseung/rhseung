import { Autocomplete } from '@base-ui/react/autocomplete';
import { Dialog } from '@base-ui/react/dialog';
import { useNavigate } from '@tanstack/react-router';
import type { ComponentType, SVGProps } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import SearchIcon from '~icons/keyline-icons/search';
import { m } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/button';

export interface SearchEntry {
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  meta?: string;
  terms: string;
  title: string;
}

// Base UI needs an index signature
export type SearchGroup = {
  items: SearchEntry[];
  name: string;
};

const styles = {
  backdrop: css({
    _ending: { opacity: 'hidden' },
    _starting: { opacity: 'hidden' },
    bg: 'bg.backdrop',
    inset: 'none',
    position: 'fixed',
    smDown: { display: 'none' },
    transitionDuration: 'normal',
    transitionProperty: 'opacity',
    transitionTimingFunction: 'out',
    zIndex: 'overlay',
  }),
  cancel: css({
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'none',
    smDown: { display: 'block' },
    textStyle: 'control.base',
  }),
  empty: css({
    paddingBlock: 'xl',
    paddingInline: 'md',
    textAlign: 'center',
    textStyle: 'body.b3',
  }),
  footer: css({
    bg: 'bg.block',
    boxShadow: 'divider.top',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'sm',
    marginBlockStart: 'sm',
    paddingBlock: 'sm',
    paddingInline: 'md',
    smDown: { display: 'none' },
    textStyle: 'caption.c2',
  }),
  group: css({ paddingBlockStart: 'sm', paddingInline: 'xs', smDown: { paddingInline: 'none' } }),
  groupLabel: css({
    paddingBlock: 'xs',
    paddingInline: 'control.inline.tiny',
    smDown: { paddingBlockStart: 'md', paddingInline: 'none' },
    textStyle: 'caption.c2',
  }),
  icon: css({ color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' }),
  input: css({
    _placeholder: { color: 'text.neutral' },
    bg: 'transparent',
    color: 'text.neutral.strong',
    flex: '1',
    minWidth: 'zero',
    outline: 'none',
    textStyle: 'body.b1',
  }),
  item: css({
    _highlighted: { bg: 'bg.neutral.soft' },
    alignItems: 'center',
    borderRadius: 'standard',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'sm',
    minHeight: 'option',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    smDown: { borderRadius: 'none', boxShadow: 'divider.bottom', minHeight: 'control.touch' },
    textStyle: 'body.b2',
  }),
  list: css({
    maxHeight: 'search.list',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    smDown: { flex: '1', maxHeight: 'unset' },
  }),
  meta: css({ marginInlineStart: 'auto', textStyle: 'caption.c1', whiteSpace: 'nowrap' }),
  panel: css({
    _ending: { opacity: 'hidden', transform: 'translateY(-6px) scale(.985)' },
    _starting: { opacity: 'hidden', transform: 'translateY(-6px) scale(.985)' },
    bg: 'bg.surface',
    borderRadius: 'container',
    boxShadow: 'popup',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: 'search',
    outline: 'none',
    overflow: 'hidden',
    smDown: {
      bg: 'bg.base',
      borderRadius: 'none',
      boxShadow: 'none',
      height: 'full',
      padding: 'md',
    },
    transitionDuration: 'normal',
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: 'out',
    width: 'full',
  }),
  query: css({
    alignItems: 'center',
    boxShadow: 'divider.bottom',
    display: 'flex',
    gap: 'sm',
    paddingBlock: 'md',
    paddingInline: 'md',
    smDown: { boxShadow: 'none', padding: 'none' },
  }),
  queryField: css({
    alignItems: 'center',
    display: 'flex',
    flex: '1',
    gap: 'sm',
    minWidth: 'zero',
    smDown: {
      bg: 'bg.neutral.soft',
      borderRadius: 'full',
      cornerShape: 'round',
      height: 'control.touch',
      paddingInline: 'control.inline',
    },
  }),
  title: css({
    minWidth: 'zero',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  viewport: css({
    alignItems: 'flex-start',
    display: 'flex',
    inset: 'none',
    justifyContent: 'center',
    paddingBlockStart: 'search.top',
    paddingInline: 'lg',
    position: 'fixed',
    smDown: { padding: 'none' },
    zIndex: 'overlay',
  }),
};

function matches(groups: SearchGroup[], query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return groups.flatMap((group) => {
    const items = group.items.filter((entry) => words.every((word) => entry.terms.includes(word)));
    return items.length > 0 ? [{ ...group, items }] : [];
  });
}

export function SearchDialog({ groups }: { groups: SearchGroup[] }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const found = useMemo(() => matches(groups, query), [groups, query]);
  const count = found.reduce((sum, group) => sum + group.items.length, 0);

  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, []);

  const go = (entry: SearchEntry) => {
    setOpen(false);
    void navigate({ href: entry.href });
  };

  return (
    <Dialog.Root
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery('');
        }
      }}
      open={open}
    >
      <Dialog.Trigger render={<IconButton aria-label={m.search_shortcut()} />}>
        <SearchIcon aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Viewport className={styles.viewport}>
          <Dialog.Popup aria-label={m.search()} className={styles.panel} initialFocus={input}>
            <Autocomplete.Root
              autoHighlight="always"
              filteredItems={found}
              inline
              items={groups}
              itemToStringValue={(entry: SearchEntry) => entry.title}
              keepHighlight
              onValueChange={setQuery}
              open
              value={query}
            >
              <div className={styles.query}>
                <label className={styles.queryField}>
                  <SearchIcon aria-hidden className={styles.icon} />
                  <Autocomplete.Input
                    aria-label={m.search_query()}
                    className={styles.input}
                    enterKeyHint="go"
                    placeholder={m.search_placeholder()}
                    ref={input}
                    type="search"
                  />
                </label>
                <Dialog.Close className={styles.cancel}>{m.cancel()}</Dialog.Close>
              </div>
              <Autocomplete.List className={styles.list}>
                {(group: SearchGroup) => (
                  <Autocomplete.Group className={styles.group} items={group.items} key={group.name}>
                    <Autocomplete.GroupLabel className={styles.groupLabel}>
                      {group.name}
                    </Autocomplete.GroupLabel>
                    <Autocomplete.Collection>
                      {(entry: SearchEntry) => (
                        <Autocomplete.Item
                          className={styles.item}
                          key={entry.href}
                          onClick={() => go(entry)}
                          value={entry}
                        >
                          <entry.icon aria-hidden className={styles.icon} />
                          <span className={styles.title}>{entry.title}</span>
                          {entry.meta ? <small className={styles.meta}>{entry.meta}</small> : null}
                        </Autocomplete.Item>
                      )}
                    </Autocomplete.Collection>
                  </Autocomplete.Group>
                )}
              </Autocomplete.List>
              <Autocomplete.Empty>
                <p className={styles.empty}>{m.search_empty({ query: query.trim() })}</p>
              </Autocomplete.Empty>
              <footer className={styles.footer}>
                <span>↑↓ {m.search_pick()}</span>
                <span>↵ {m.search_open()}</span>
                <span>esc {m.search_close()}</span>
                {query.trim() ? (
                  <span className={css({ marginInlineStart: 'auto' })}>
                    {m.search_count({ count })}
                  </span>
                ) : null}
              </footer>
            </Autocomplete.Root>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
