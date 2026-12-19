import { Field as BaseField } from '@base-ui/react/field';
import type { ComponentProps, ReactNode } from 'react';
import { createContext, use } from 'react';
import { css, cva } from 'styled-system/css';

const root = cva({
  base: { display: 'flex', flexDirection: 'column', gap: 'field.gap', minWidth: 'zero' },
  defaultVariants: { orientation: 'vertical' },
  variants: {
    orientation: {
      horizontal: {
        '& > :not([data-field-part])': { gridColumn: '2', gridRow: '1 / span 3' },
        '& > [data-field-part] + [data-field-part]': { marginBlockStart: 'xs' },
        alignItems: 'center',
        columnGap: 'md',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        rowGap: 'none',
      },
      vertical: {},
    },
  },
});

const styles = {
  description: css({ color: 'text.neutral', textStyle: 'body.b3' }),
  error: css({ color: 'text.danger', textStyle: 'body.b3' }),
  hint: css({ color: 'text.neutral', textStyle: 'body.b3' }),
  label: css({
    '&[data-disabled]': { opacity: 'disabled' },
    color: 'text.neutral.strong',
    display: 'inline-flex',
    gap: 'xs',
    textStyle: 'label.base',
    width: 'fit',
  }),
  required: css({ color: 'text.danger' }),
};

type RootProps = Omit<ComponentProps<typeof BaseField.Root>, 'className'> & {
  orientation?: 'horizontal' | 'vertical';
};

const Invalid = createContext(false);

function FieldRoot({ orientation, ...props }: RootProps) {
  return (
    <Invalid value={props.invalid ?? false}>
      <BaseField.Root {...props} className={root({ orientation })} />
    </Invalid>
  );
}

function FieldLabel({
  children,
  required = false,
  ...props
}: Omit<ComponentProps<typeof BaseField.Label>, 'className'> & { required?: boolean }) {
  return (
    <BaseField.Label {...props} className={styles.label} data-field-part="">
      {children}
      {required ? (
        <span aria-hidden className={styles.required}>
          *
        </span>
      ) : null}
    </BaseField.Label>
  );
}

function FieldDescription(props: { children: ReactNode }) {
  return <BaseField.Description {...props} className={styles.description} data-field-part="" />;
}

function FieldHint(props: { children: ReactNode }) {
  return use(Invalid) ? null : (
    <BaseField.Description {...props} className={styles.hint} data-field-part="" />
  );
}

function FieldError(props: Omit<ComponentProps<typeof BaseField.Error>, 'className'>) {
  return <BaseField.Error {...props} className={styles.error} data-field-part="" />;
}

export const Field = {
  Description: FieldDescription,
  Error: FieldError,
  Hint: FieldHint,
  Label: FieldLabel,
  Root: FieldRoot,
};
