import { Combobox } from '@base-ui/react/combobox';
import { Popover } from '@base-ui/react/popover';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { css, cva } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import ChevronLeftIcon from '~icons/keyline-icons/chevron-left';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import PlusIcon from '~icons/keyline-icons/plus';
import { getLocale, m } from '@/shared/i18n';
import { Temporal } from '@/shared/lib/temporal';
import type { Hue } from '@/shared/styles/palette';
import { IconButton } from '@/shared/ui/button';
import { ScrollArea } from '@/shared/ui/scroll-area';

const styles = {
  foot: css({
    boxShadow: 'divider.top',
    display: 'flex',
    gap: 'xs',
    justifyContent: 'space-between',
    marginBlockStart: 'xs',
    paddingBlockStart: 'xs',
  }),
  footButton: css({
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    height: 'control',
    paddingInline: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'body.b3',
  }),
  head: css({
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    paddingBlockEnd: 'xs',
  }),
  headLabel: css({ color: 'text.neutral.strong', fontWeight: 'semibold', textStyle: 'body.b2' }),
  months: css({
    display: 'grid',
    gap: 'segment.gap',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  }),
  popup: css({
    _ending: { opacity: 'hidden', transform: 'scale(0.96)' },
    _starting: { opacity: 'hidden', transform: 'scale(0.96)' },
    bg: 'bg.surface',
    borderRadius: 'lg',
    boxShadow: 'popup',
    outline: 'none',
    padding: 'xs',
    transformOrigin: 'var(--transform-origin)',
    transitionDuration: 'fast',
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: 'out',
    width: 'picker',
  }),
};

const cell = cva({
  base: {
    alignItems: 'center',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    fontVariantNumeric: 'tabular-nums',
    height: 'picker.cell',
    justifyContent: 'center',
    stateLayer: 'base',
    textStyle: 'body.b3',
  },
  variants: {
    state: {
      current: { boxShadow: 'ring' },
      none: {},
      selected: { bg: 'bg.scheme.deep', color: 'text.on.scheme.deep', stateLayer: 'solid' },
    },
  },
});

function Shell({
  children,
  hue,
  onOpenChange,
  open,
  trigger,
}: {
  children: ReactNode;
  hue: Hue | undefined;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  trigger: ReactNode;
}) {
  return (
    <Popover.Root onOpenChange={onOpenChange} open={open}>
      {trigger}
      <Popover.Portal>
        <Popover.Positioner align="start" className={css({ zIndex: 'popup' })} sideOffset={6}>
          <Popover.Popup className={styles.popup} data-scheme={hue ?? 'neutral'}>
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Head({
  label,
  onNext,
  onPrevious,
}: {
  label: string;
  onNext: () => void;
  onPrevious: () => void;
}) {
  return (
    <div className={styles.head}>
      <IconButton aria-label={m.editor_previous()} onClick={onPrevious} size="tiny">
        <ChevronLeftIcon aria-hidden />
      </IconButton>
      <span className={styles.headLabel}>{label}</span>
      <IconButton aria-label={m.editor_next()} onClick={onNext} size="tiny">
        <ChevronRightIcon aria-hidden />
      </IconButton>
    </div>
  );
}

const today = () => Temporal.Now.plainDateISO('Asia/Seoul');

export function MonthPicker({
  extra,
  hue,
  onChange,
  trigger,
  value,
}: {
  extra?: (close: () => void) => ReactNode;
  hue: Hue | undefined;
  onChange: (value: Temporal.PlainYearMonth) => void;
  trigger: ReactNode;
  value: Temporal.PlainYearMonth | undefined;
}) {
  const [open, setOpen] = useState(false);
  const now = today().toPlainYearMonth();
  const [year, setYear] = useState((value ?? now).year);
  return (
    <Shell
      hue={hue}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setYear((value ?? now).year);
        }
      }}
      open={open}
      trigger={trigger}
    >
      <Head
        label={Temporal.PlainYearMonth.from({ month: 1, year }).toLocaleString(getLocale(), {
          calendar: 'iso8601',
          year: 'numeric',
        })}
        onNext={() => setYear(year + 1)}
        onPrevious={() => setYear(year - 1)}
      />
      <div className={styles.months}>
        {Array.from({ length: 12 }, (_, index) => {
          const month = Temporal.PlainYearMonth.from({ month: index + 1, year });
          const state = value?.equals(month) ? 'selected' : now.equals(month) ? 'current' : 'none';
          return (
            <button
              className={cell({ state })}
              key={index}
              onClick={() => {
                onChange(month);
                setOpen(false);
              }}
              type="button"
            >
              {month.toLocaleString(getLocale(), { calendar: 'iso8601', month: 'short' })}
            </button>
          );
        })}
      </div>
      {extra ? <div className={styles.foot}>{extra(() => setOpen(false))}</div> : null}
    </Shell>
  );
}

export const PickerTrigger = Popover.Trigger;
export const pickerFootButton = styles.footButton;

const tagStyles = {
  check: css({
    color: 'text.scheme',
    flex: 'none',
    height: 'icon',
    marginInlineStart: 'auto',
    width: 'icon',
  }),
  empty: css({
    _empty: { display: 'none' },
    color: 'text.neutral',
    paddingBlock: 'sm',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
  }),
  filter: css({
    _placeholder: { color: 'text.neutral.subtle' },
    bg: 'bg.neutral.soft',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    height: 'control',
    marginBlockEnd: 'xs',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
    width: 'full',
  }),
  list: css({ display: 'flex', flexDirection: 'column' }),
  option: css({
    '&[data-highlighted]': { bg: 'text.neutral.strong/7' },
    alignItems: 'center',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'sm',
    minHeight: 'option',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
    userSelect: 'none',
  }),
  plus: css({ color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' }),
  scroll: css({ maxHeight: 'picker.list' }),
};

const createPrefix = '\u0000create:';

export function TagPicker({
  all,
  children,
  className,
  hue,
  onChange,
  value,
}: {
  all: string[];
  children: ReactNode;
  className: string;
  hue: Hue | undefined;
  onChange: (value: string[]) => void;
  value: string[];
}) {
  const [query, setQuery] = useState('');
  const trimmed = query.trim();
  const known = [...new Set([...value, ...all])].toSorted((a, b) => a.localeCompare(b));
  const fresh =
    trimmed && !known.some((tag) => tag.toLowerCase() === trimmed.toLowerCase()) ? trimmed : '';
  const items = fresh ? [...known, `${createPrefix}${fresh}`] : known;
  return (
    <Combobox.Root
      filter={(item: string, input: string) =>
        item.startsWith(createPrefix) || item.toLowerCase().includes(input.trim().toLowerCase())
      }
      inputValue={query}
      items={items}
      multiple
      onInputValueChange={setQuery}
      onOpenChange={(open) => {
        if (!open) {
          setQuery('');
        }
      }}
      onValueChange={(next: string[]) => {
        onChange(
          next.map((tag) => (tag.startsWith(createPrefix) ? tag.slice(createPrefix.length) : tag)),
        );
        setQuery('');
      }}
      value={value}
    >
      <Combobox.Trigger className={className}>{children}</Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner align="start" className={css({ zIndex: 'popup' })} sideOffset={6}>
          <Combobox.Popup className={styles.popup} data-scheme={hue ?? 'neutral'}>
            <Combobox.Input
              aria-label={m.editor_tag_find()}
              className={tagStyles.filter}
              placeholder={m.editor_tag_placeholder()}
              spellCheck={false}
            />
            <Combobox.Empty className={tagStyles.empty}>{m.editor_tag_empty()}</Combobox.Empty>
            <ScrollArea className={tagStyles.scroll}>
              <Combobox.List className={tagStyles.list}>
                {(tag: string) =>
                  tag.startsWith(createPrefix) ? (
                    <Combobox.Item className={tagStyles.option} key={tag} value={tag}>
                      <PlusIcon aria-hidden className={tagStyles.plus} />
                      {m.editor_tag_create({ tag: tag.slice(createPrefix.length) })}
                    </Combobox.Item>
                  ) : (
                    <Combobox.Item className={tagStyles.option} key={tag} value={tag}>
                      {tag}
                      <Combobox.ItemIndicator className={css({ display: 'contents' })}>
                        <CheckIcon aria-hidden className={tagStyles.check} />
                      </Combobox.ItemIndicator>
                    </Combobox.Item>
                  )
                }
              </Combobox.List>
            </ScrollArea>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
