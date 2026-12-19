import { Popover } from '@base-ui/react/popover';
import { useEffect, useState } from 'react';
import { css, cva, cx } from 'styled-system/css';
import { z } from 'zod/mini';
import PlusIcon from '~icons/keyline-icons/plus';
import SearchIcon from '~icons/keyline-icons/search';
import { m } from '@/shared/i18n';
import { TextField } from '@/shared/ui/form';
import { panel } from '@/shared/ui/panel';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { useRemoteIcon } from './icon-store';

const suggested = [
  'simple-icons:github',
  'simple-icons:npm',
  'simple-icons:youtube',
  'simple-icons:figma',
  'simple-icons:arxiv',
  'simple-icons:googleplay',
  'simple-icons:apple',
  'keyline-icons:arrow-up-right',
  'keyline-icons:globe',
  'keyline-icons:link',
  'keyline-icons:file-text',
  'keyline-icons:book-open',
  'keyline-icons:package',
  'keyline-icons:download',
  'keyline-icons:play',
  'keyline-icons:code',
];

const variant = /-(duotone|fill|sharp|two-tone)(-|$)/;
const named = /^[a-z0-9-]+:[a-z0-9-]+$/;
const found = z.object({ icons: z.array(z.string()) });

const styles = {
  cells: css({
    display: 'grid',
    gap: 'picker.gap',
    gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  }),
  empty: css({
    color: 'text.neutral',
    paddingBlock: 'md',
    textAlign: 'center',
    textStyle: 'body.b3',
  }),
  name: css({
    color: 'text.neutral',
    overflow: 'hidden',
    paddingBlockStart: 'xs',
    paddingInline: 'sm',
    textOverflow: 'ellipsis',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  popup: css({ gap: 'xs', width: 'picker' }),
  preview: css({ display: 'inline-block', flex: 'none', height: 'icon', width: 'icon' }),
  scroll: css({ maxHeight: 'picker.list' }),
};

const cell = cva({
  base: {
    _focusVisible: { outlineOffset: '-focus' },
    alignItems: 'center',
    borderRadius: 'field.tiny',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    height: 'field',
    justifyContent: 'center',
    stateLayer: 'base',
  },
  variants: {
    selected: {
      false: {},
      true: {
        _focusVisible: { outlineColor: 'bg.base', outlineOffset: '-xs' },
        bg: 'bg.neutral.solid',
        color: 'text.on.neutral.solid',
      },
    },
  },
});

const tile = css({
  _focusVisible: { outline: '1.5px solid {colors.bg.scheme.solid}', outlineOffset: 'none' },
  '&[data-popup-open]': { outline: '1.5px solid {colors.bg.scheme.solid}', outlineOffset: 'none' },
  alignItems: 'center',
  bg: 'bg.neutral.soft',
  borderRadius: 'field',
  color: 'text.neutral.strong',
  cursor: 'pointer',
  display: 'flex',
  flex: 'none',
  height: 'field',
  justifyContent: 'center',
  outline: 'none',
  width: 'field',
});

export function IconPreview({ className, name }: { className?: string; name: string }) {
  const icon = useRemoteIcon(name);
  return icon ? (
    <svg
      aria-hidden
      className={cx(styles.preview, className)}
      dangerouslySetInnerHTML={{ __html: icon.body }}
      viewBox={icon.viewBox}
    />
  ) : (
    <span aria-hidden className={cx(styles.preview, className)} />
  );
}

export function IconPicker({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const trimmed = query.trim().toLowerCase();
  useEffect(() => {
    if (!trimmed) {
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(
        `https://api.iconify.design/search?prefixes=simple-icons,keyline-icons&limit=240&query=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal },
      )
        .then(async (response) => found.parse(await response.json()).icons)
        .then((icons) => setResults(icons.filter((icon) => !variant.test(icon))))
        .catch(() => setResults([]));
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);
  const icons = trimmed
    ? [...new Set([...(named.test(trimmed) ? [trimmed] : []), ...results])]
    : [...new Set([...(value ? [value] : []), ...suggested])];
  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (!open) {
          setQuery('');
        }
      }}
    >
      <Popover.Trigger
        aria-label={m.editor_icon_pick({ label })}
        className={tile}
        title={value || undefined}
      >
        {value ? <IconPreview name={value} /> : <PlusIcon aria-hidden />}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="start" className={css({ zIndex: 'popup' })} sideOffset={6}>
          <Popover.Popup className={cx(panel, styles.popup)}>
            <TextField
              aria-label={m.editor_icon_find()}
              autoFocus
              icon={SearchIcon}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={m.editor_icon_find()}
              size="tiny"
              spellCheck={false}
              value={query}
            />
            <ScrollArea className={styles.scroll}>
              {icons.length === 0 ? (
                <p className={styles.empty}>{m.editor_icon_none()}</p>
              ) : (
                <div className={styles.cells}>
                  {icons.map((icon) => (
                    <Popover.Close
                      aria-label={icon}
                      className={cell({ selected: icon === value })}
                      key={icon}
                      onClick={() => onChange(icon)}
                      title={icon}
                    >
                      <IconPreview name={icon} />
                    </Popover.Close>
                  ))}
                </div>
              )}
            </ScrollArea>
            {value ? <span className={styles.name}>{value}</span> : null}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
