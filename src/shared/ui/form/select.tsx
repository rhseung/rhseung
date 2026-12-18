import { Select as BaseSelect } from '@base-ui/react/select';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { css, cx } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import { option, panel } from '../panel';
import type { SurfaceProps } from './surface';
import { surface } from './surface';

const styles = {
  chevron: css({ marginInlineStart: 'auto' }),
  popup: css({ minWidth: 'var(--anchor-width)' }),
  trigger: css({ cursor: 'pointer', textAlign: 'start' }),
  value: css({
    flex: '1',
    minWidth: 'zero',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
};

export interface SelectItem<T extends string> {
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: T;
}

export function Select<T extends string>({
  'aria-label': label,
  disabled,
  items,
  onValueChange,
  placeholder,
  size,
  trailing,
  value,
  variant,
}: Pick<SurfaceProps, 'size' | 'variant'> & {
  'aria-label'?: string;
  disabled?: boolean;
  items: SelectItem<T>[];
  onValueChange: (value: T) => void;
  placeholder?: string;
  trailing?: ReactNode;
  value: null | T;
}) {
  const current = items.find((item) => item.value === value);
  return (
    <BaseSelect.Root
      disabled={disabled}
      items={items}
      onValueChange={(next: null | T) => {
        if (next !== null) {
          onValueChange(next);
        }
      }}
      value={value}
    >
      <BaseSelect.Trigger
        aria-label={label}
        className={cx(surface({ size, variant }), styles.trigger)}
      >
        {current?.icon ? <current.icon aria-hidden /> : null}
        <BaseSelect.Value className={styles.value} placeholder={placeholder} />
        {trailing}
        <ChevronDownIcon aria-hidden className={styles.chevron} />
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          className={css({ zIndex: 'popup' })}
          sideOffset={6}
        >
          <BaseSelect.Popup className={cx(panel, styles.popup)}>
            <BaseSelect.List>
              {items.map((item) => (
                <BaseSelect.Item className={option()} key={item.value} value={item.value}>
                  {item.icon ? <item.icon aria-hidden /> : null}
                  <BaseSelect.ItemText>{item.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className={css({ display: 'contents' })}>
                    <CheckIcon aria-hidden data-check="" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
