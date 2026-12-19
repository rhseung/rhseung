import type { MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import ListIcon from '~icons/keyline-icons/list';
import XIcon from '~icons/keyline-icons/x';
import { m } from '@/shared/i18n';
import type { Heading } from '@/shared/lib/markdown';
import { IconButton } from '@/shared/ui/button';
import { Drawer } from '@/shared/ui/drawer';

const styles = {
  fab: css({
    _active: { transform: 'scale(0.94)' },
    '& > svg': { height: 'icon.heading', width: 'icon.heading' },
    alignItems: 'center',
    bg: 'bg.surface',
    borderRadius: 'full',
    boxShadow: 'popup',
    color: 'text.neutral.strong',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'grid',
    fontSize: 'h3',
    height: 'control.touch',
    insetBlockEnd: 'row',
    insetInlineEnd: 'row',
    justifyContent: 'center',
    position: 'fixed',
    transitionDuration: 'press',
    transitionProperty: 'transform',
    transitionTimingFunction: 'out',
    width: 'control.touch',
    xl: { display: 'none' },
    zIndex: 'nav',
  }),
  header: css({ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }),
  sheet: css({
    '& a': {
      _focusVisible: { outlineOffset: '-focus' },
      _hover: { bg: 'text.neutral.strong/6', color: 'text.neutral.strong' },
      borderRadius: 'md',
      color: 'text.neutral',
      display: 'block',
      paddingBlock: 'sm',
      paddingInline: 'stack',
      textStyle: 'block.toc.sheet',
    },
    '& a[aria-current]': { color: 'text.neutral.strong', fontWeight: 'semibold' },
    '& a[data-depth="3"]': {
      paddingInlineStart: 'toc.indent.sheet',
      textStyle: 'block.toc.sheetSub',
    },
    flex: '1',
    overflowY: 'auto',
  }),
  side: css({
    '& a': { borderRadius: 'xs', color: 'text.neutral', paddingBlock: 'toc.item' },
    '& a:hover, & a[aria-current]': { color: 'text.neutral.strong' },
    '& a[aria-current]': { fontWeight: 'semibold' },
    '& a[data-depth="3"]': { paddingInlineStart: 'toc.indent' },
    display: 'flex',
    flexDirection: 'column',
    textStyle: 'block.toc',
  }),
  stick: css({
    display: 'flex',
    flexDirection: 'column',
    insetBlockStart: 'page.top',
    margin: '-xs',
    maxHeight: '[calc(100dvh - 80px)]',
    overflowY: 'auto',
    padding: 'xs',
    position: 'sticky',
    scrollbarWidth: 'none',
  }),
};

export type TocPick = (entry: Heading) => void;

function Links({
  active,
  className,
  entries,
  onPick,
}: {
  active: string;
  className: string;
  entries: Heading[];
  onPick?: ((entry: Heading, event: MouseEvent) => void) | undefined;
}) {
  return (
    <nav aria-label={m.toc_label()} className={className}>
      {entries.map((entry) => (
        <a
          aria-current={entry.id === active ? 'location' : undefined}
          data-depth={entry.depth}
          href={`#${entry.id}`}
          key={entry.id}
          onClick={(event) => onPick?.(entry, event)}
        >
          {entry.text}
        </a>
      ))}
    </nav>
  );
}

function picked(pick: TocPick | undefined) {
  return pick
    ? (entry: Heading, event: MouseEvent) => {
        event.preventDefault();
        pick(entry);
      }
    : undefined;
}

export function SideToc({
  active,
  entries,
  onPick,
}: {
  active: string;
  entries: Heading[];
  onPick?: TocPick;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    const link = element?.querySelector<HTMLElement>('[aria-current]');
    if (!element || !link) {
      return;
    }
    const top =
      link.getBoundingClientRect().top - element.getBoundingClientRect().top + element.scrollTop;
    if (
      top < element.scrollTop ||
      top + link.offsetHeight > element.scrollTop + element.clientHeight
    ) {
      element.scrollTo({ behavior: 'smooth', top: top - element.clientHeight / 3 });
    }
  }, [active]);

  return (
    <div className={styles.stick} ref={box}>
      <Links active={active} className={styles.side} entries={entries} onPick={picked(onPick)} />
    </div>
  );
}

export function TocSheet({
  active,
  entries,
  onPick,
}: {
  active: string;
  entries: Heading[];
  onPick?: TocPick;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Drawer.Root onOpenChange={setOpen} open={open} swipeDirection="right">
      <Drawer.Trigger aria-label={m.toc_open()} className={styles.fab}>
        <ListIcon aria-hidden />
      </Drawer.Trigger>
      <Drawer.Popup>
        <header className={styles.header}>
          <Drawer.Title>{m.toc_label()}</Drawer.Title>
          <Drawer.Close render={<IconButton aria-label={m.toc_close()} />}>
            <XIcon aria-hidden />
          </Drawer.Close>
        </header>
        <Links
          active={active}
          className={styles.sheet}
          entries={entries}
          onPick={(entry, event) => {
            picked(onPick)?.(entry, event);
            setOpen(false);
          }}
        />
      </Drawer.Popup>
    </Drawer.Root>
  );
}
