import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset';
import type { ReactNode } from 'react';
import { css } from 'styled-system/css';

const styles = {
  head: css({
    alignItems: 'center',
    display: 'flex',
    gap: 'sm',
    justifyContent: 'space-between',
    minHeight: 'control.tiny',
  }),
  legend: css({ color: 'text.neutral.strong', textStyle: 'label.base' }),
  root: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'field.gap',
    minWidth: 'zero',
    width: 'full',
  }),
};

export function Fieldset({
  action,
  children,
  legend,
}: {
  action?: ReactNode;
  children: ReactNode;
  legend: ReactNode;
}) {
  return (
    <BaseFieldset.Root className={styles.root}>
      <div className={styles.head}>
        <BaseFieldset.Legend className={styles.legend}>{legend}</BaseFieldset.Legend>
        {action}
      </div>
      {children}
    </BaseFieldset.Root>
  );
}
