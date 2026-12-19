import { Autocomplete } from '@base-ui/react/autocomplete';
import { Dialog } from '@base-ui/react/dialog';
import { useNavigate, useRouter } from '@tanstack/react-router';
import type { ComponentType, SVGProps } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import SearchIcon from '~icons/keyline-icons/search';
import type { FileRouteTypes } from '@/routeTree.gen';
import { m } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/button';
import { Kbd } from '@/shared/ui/kbd';
import { Tooltip } from '@/shared/ui/tooltip';

export interface SearchEntry {
  hash?: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  meta?: string;
  params: { slug?: string };
  terms: string;
  title: string;
  to: FileRouteTypes['to'];
}

// Base UI needs an index signature
export type SearchGroup = {
  items: SearchEntry[];
  name: string;
  queryOnly?: boolean;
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
    paddingBlock: 'sm',
    smDown: { display: 'block' },
    textStyle: 'search.option.compact',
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
    color: 'text.neutral',
    columnGap: 'search.footer.column',
    display: 'flex',
    flexWrap: 'wrap',
    marginBlockStart: 'sm',
    paddingBlock: 'search.footer.y',
    paddingInline: 'md',
    rowGap: 'search.footer.row',
    smDown: { display: 'none' },
    textStyle: 'search.footer',
  }),
  group: css({ paddingBlockStart: 'sm', paddingInline: 'xs', smDown: { padding: 'none' } }),
  groupLabel: css({
    color: 'text.neutral',
    paddingBlockEnd: 'search.group',
    paddingBlockStart: 'xs',
    paddingInline: 'control.inline.tiny',
    smDown: {
      paddingBlockStart: 'search.compact.group',
      paddingInline: 'none',
      textStyle: 'search.group.compact',
    },
    textStyle: 'search.group',
  }),
  icon: css({ color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' }),
  input: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'transparent',
    color: 'text.neutral.strong',
    flex: '1',
    minWidth: 'zero',
    outline: 'none',
    smDown: { textStyle: 'search.input.compact' },
    textStyle: 'search.input',
  }),
  item: css({
    alignItems: 'center',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'search.gap',
    minHeight: 'search.option',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    smDown: {
      borderRadius: 'none',
      boxShadow: 'divider.bottom',
      gap: 'search.compact.gap',
      minHeight: 'search.option.compact',
      paddingInline: 'xs',
      textStyle: 'search.option.compact',
    },
    stateLayer: 'base',
    textStyle: 'search.option',
  }),
  items: css({ padding: 'xs', smDown: { padding: 'none' } }),
  kbdHint: css({ display: 'flex', smDown: { display: 'none' } }),
  list: css({
    maxHeight: 'search.list',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    smDown: { flex: '1', maxHeight: 'unset' },
  }),
  meta: css({
    color: 'text.neutral',
    marginInlineStart: 'auto',
    textStyle: 'search.meta',
    whiteSpace: 'nowrap',
  }),
  panel: css({
    _ending: { opacity: 'hidden', transform: 'translateY(-6px) scale(.985)' },
    _starting: { opacity: 'hidden', transform: 'translateY(-6px) scale(.985)' },
    bg: 'bg.surface',
    borderRadius: 'lg',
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
      paddingBlockEnd: 'xl',
      paddingBlockStart: 'md',
      paddingInline: 'md',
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
    gap: 'search.gap',
    paddingBlock: 'search.query',
    paddingInline: 'md',
    smDown: { boxShadow: 'none', gap: 'search.compact.gap', padding: 'none' },
  }),
  queryField: css({
    alignItems: 'center',
    display: 'flex',
    flex: '1',
    gap: 'search.gap',
    minWidth: 'zero',
    smDown: {
      bg: 'bg.neutral.soft',
      borderRadius: 'full',
      cornerShape: 'round',
      gap: 'sm',
      height: 'control.touch',
      paddingInline: 'control.inline',
    },
  }),
  tile: css({
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'sm',
    color: 'text.neutral',
    display: 'grid',
    flex: 'none',
    height: 'tile.sm',
    placeItems: 'center',
    smDown: { borderRadius: 'md', height: 'tile.md', width: 'tile.md' },
    width: 'tile.sm',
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
    if (group.queryOnly && words.length === 0) {
      return [];
    }
    const items = group.items.filter((entry) => words.every((word) => entry.terms.includes(word)));
    return items.length > 0 ? [{ ...group, items }] : [];
  });
}

export function SearchDialog({ groups }: { groups: SearchGroup[] }) {
  const navigate = useNavigate();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const found = useMemo(() => matches(groups, query), [groups, query]);
  const count = found.reduce((sum, group) => sum + group.items.length, 0);
  const preload = useCallback(
    (entry: SearchEntry) => {
      void router.preloadRoute({ params: entry.params, to: entry.to });
    },
    [router],
  );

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

  useEffect(() => {
    if (!open) {
      return;
    }
    for (const entry of groups.flatMap((group) => (group.queryOnly ? [] : group.items))) {
      preload(entry);
    }
  }, [groups, open, preload]);

  const go = (entry: SearchEntry) => {
    setOpen(false);
    void navigate({
      ...(entry.hash === undefined ? null : { hash: entry.hash }),
      params: entry.params,
      to: entry.to,
    });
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
      <Tooltip keys={['mod', 'K']} label={m.search()}>
        <Dialog.Trigger
          render={<IconButton aria-keyshortcuts="Control+K Meta+K" aria-label={m.search()} />}
        >
          <SearchIcon aria-hidden />
        </Dialog.Trigger>
      </Tooltip>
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
              onItemHighlighted={(entry: SearchEntry | undefined) => {
                if (entry) {
                  preload(entry);
                }
              }}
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
                <span className={styles.kbdHint}>
                  <Kbd>esc</Kbd>
                </span>
                <Dialog.Close className={styles.cancel}>{m.cancel()}</Dialog.Close>
              </div>
              <Autocomplete.List className={styles.list}>
                {(group: SearchGroup) => (
                  <Autocomplete.Group className={styles.group} items={group.items} key={group.name}>
                    <Autocomplete.GroupLabel className={styles.groupLabel}>
                      {group.name}
                    </Autocomplete.GroupLabel>
                    <div className={styles.items}>
                      <Autocomplete.Collection>
                        {(entry: SearchEntry) => (
                          <Autocomplete.Item
                            className={styles.item}
                            key={`${entry.to}:${entry.params.slug ?? entry.hash ?? ''}`}
                            onClick={() => go(entry)}
                            value={entry}
                          >
                            <span aria-hidden className={styles.tile}>
                              <entry.icon className={styles.icon} />
                            </span>
                            <span className={styles.title}>{entry.title}</span>
                            {entry.meta ? (
                              <small className={styles.meta}>{entry.meta}</small>
                            ) : null}
                          </Autocomplete.Item>
                        )}
                      </Autocomplete.Collection>
                    </div>
                  </Autocomplete.Group>
                )}
              </Autocomplete.List>
              <Autocomplete.Empty>
                <p className={styles.empty}>{m.search_empty({ query: query.trim() })}</p>
              </Autocomplete.Empty>
              <footer className={styles.footer}>
                <span>
                  <Kbd>↑</Kbd> <Kbd>↓</Kbd> {m.search_pick()}
                </span>
                <span>
                  <Kbd>↵</Kbd> {m.search_open()}
                </span>
                <span>
                  <Kbd>esc</Kbd> {m.search_close()}
                </span>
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
