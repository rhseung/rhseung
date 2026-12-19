import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset';
import type { ReactNode } from 'react';
import { css, cva } from 'styled-system/css';

const root = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'field.gap',
    minWidth: 'zero',
    width: 'full',
  },
  defaultVariants: { orientation: 'vertical' },
  variants: {
    orientation: {
      horizontal: {
        alignItems: 'start',
        columnGap: 'md',
        display: 'grid',
        gridTemplateColumns: 'token(sizes.field.label) minmax(0, 1fr)',
      },
      vertical: {},
    },
  },
});

const head = cva({
  base: {
    alignItems: 'center',
    display: 'flex',
    gap: 'sm',
    justifyContent: 'space-between',
    minHeight: 'control.tiny',
  },
  variants: {
    orientation: { horizontal: { minHeight: 'field' }, vertical: {} },
  },
});

const styles = {
  body: css({ display: 'flex', flexDirection: 'column', gap: 'sm', minWidth: 'zero' }),
  legend: css({ color: 'text.neutral.strong', textStyle: 'label.base' }),
};

export function Fieldset({
  action,
  children,
  legend,
  orientation,
}: {
  action?: ReactNode;
  children: ReactNode;
  legend: ReactNode;
  orientation?: 'horizontal' | 'vertical' | undefined;
}) {
  return (
    <BaseFieldset.Root className={root({ orientation })}>
      <div className={head({ orientation })}>
        <BaseFieldset.Legend className={styles.legend}>{legend}</BaseFieldset.Legend>
        {orientation === 'horizontal' ? null : action}
      </div>
      <div className={styles.body}>
        {children}
        {orientation === 'horizontal' ? action : null}
      </div>
    </BaseFieldset.Root>
  );
}
