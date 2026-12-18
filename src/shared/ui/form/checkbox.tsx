import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import type { ComponentProps, ReactNode } from 'react';
import { css } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';

const styles = {
  box: css({
    _disabled: { cursor: 'not-allowed', opacity: 'disabled' },
    _focusVisible: { outline: '2px solid {colors.bg.scheme.solid}', outlineOffset: 'focus' },
    '&[data-checked]': { bg: 'bg.neutral.solid', boxShadow: 'none' },
    alignItems: 'center',
    bg: 'bg.base',
    borderRadius: 'xs',
    boxShadow: 'control.outline',
    color: 'text.on.neutral.solid',
    cursor: 'pointer',
    display: 'inline-flex',
    flex: 'none',
    height: 'icon',
    justifyContent: 'center',
    width: 'icon',
  }),
  check: css({ '& path': { strokeWidth: 'tick' }, height: 'icon.tiny', width: 'icon.tiny' }),
  label: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'sm',
    textStyle: 'field',
    width: 'fit',
  }),
};

export function Checkbox({
  children,
  ...props
}: Omit<ComponentProps<typeof BaseCheckbox.Root>, 'children' | 'className'> & {
  children: ReactNode;
}) {
  return (
    <label className={styles.label}>
      <BaseCheckbox.Root {...props} className={styles.box}>
        <BaseCheckbox.Indicator className={css({ display: 'contents' })}>
          <CheckIcon aria-hidden className={styles.check} />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {children}
    </label>
  );
}
