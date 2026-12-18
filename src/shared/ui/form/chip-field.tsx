import { Combobox } from '@base-ui/react/combobox';
import { useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import PlusIcon from '~icons/keyline-icons/plus';
import XIcon from '~icons/keyline-icons/x';
import { option, panel } from '../panel';
import { ScrollArea } from '../scroll-area';
import { control, surface } from './surface';

const styles = {
  chip: css({
    alignItems: 'center',
    bg: 'text.neutral.strong/10',
    borderRadius: 'full',
    color: 'text.neutral.strong',
    cornerShape: 'round',
    display: 'inline-flex',
    gap: 'xs',
    height: 'chip',
    paddingInlineEnd: 'xs',
    paddingInlineStart: 'control.inline.tiny',
    textStyle: 'label.tiny',
  }),
  empty: css({
    _empty: { display: 'none' },
    color: 'text.neutral',
    paddingBlock: 'sm',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
  }),
  input: css({ minWidth: 'chip.input', paddingInlineStart: 'xs' }),
  list: css({ display: 'flex', flexDirection: 'column' }),
  popup: css({ minWidth: 'var(--anchor-width)' }),
  remove: css({
    '& svg': { height: 'icon.chip', width: 'icon.chip' },
    alignItems: 'center',
    borderRadius: 'full',
    color: 'text.neutral',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    height: 'chip.remove',
    justifyContent: 'center',
    stateLayer: 'base',
    width: 'chip.remove',
  }),
  scroll: css({ maxHeight: 'picker.list' }),
};

const createPrefix = '\u0000create:';

export function ChipField({
  createLabel,
  emptyLabel,
  label,
  onValueChange,
  options,
  placeholder,
  removeLabel,
  value,
}: {
  createLabel: (value: string) => string;
  emptyLabel: string;
  label: string;
  onValueChange: (value: string[]) => void;
  options: string[];
  placeholder: string;
  removeLabel: (value: string) => string;
  value: string[];
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const trimmed = query.trim();
  const known = [...new Set([...value, ...options])].toSorted((a, b) => a.localeCompare(b));
  const fresh =
    trimmed && !known.some((each) => each.toLowerCase() === trimmed.toLowerCase()) ? trimmed : '';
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
      onValueChange={(next: string[]) => {
        onValueChange(
          next.map((each) =>
            each.startsWith(createPrefix) ? each.slice(createPrefix.length) : each,
          ),
        );
        setQuery('');
      }}
      value={value}
    >
      <Combobox.Chips className={surface({ layout: 'chips' })} ref={anchor}>
        {value.map((each) => (
          <Combobox.Chip className={styles.chip} key={each}>
            {each}
            <Combobox.ChipRemove aria-label={removeLabel(each)} className={styles.remove}>
              <XIcon aria-hidden />
            </Combobox.ChipRemove>
          </Combobox.Chip>
        ))}
        <Combobox.Input
          aria-label={label}
          className={cx(control, styles.input)}
          placeholder={value.length === 0 ? placeholder : undefined}
          spellCheck={false}
        />
      </Combobox.Chips>
      <Combobox.Portal>
        <Combobox.Positioner
          align="start"
          anchor={anchor}
          className={css({ zIndex: 'popup' })}
          sideOffset={6}
        >
          <Combobox.Popup className={cx(panel, styles.popup)}>
            <Combobox.Empty className={styles.empty}>{emptyLabel}</Combobox.Empty>
            <ScrollArea className={styles.scroll}>
              <Combobox.List className={styles.list}>
                {(item: string) =>
                  item.startsWith(createPrefix) ? (
                    <Combobox.Item className={option()} key={item} value={item}>
                      <PlusIcon aria-hidden />
                      {createLabel(item.slice(createPrefix.length))}
                    </Combobox.Item>
                  ) : (
                    <Combobox.Item className={option()} key={item} value={item}>
                      {item}
                      <Combobox.ItemIndicator className={css({ display: 'contents' })}>
                        <CheckIcon aria-hidden data-check="" />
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
