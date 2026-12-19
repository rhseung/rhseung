import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps, ReactNode } from 'react';
import type { RecipeVariantProps } from 'styled-system/css';
import { cva } from 'styled-system/css';
import { PendingText, Spinner } from '../pending';

export const buttonStyle = cva({
  base: {
    _active: { transform: 'scale(0.96)' },
    _disabled: { cursor: 'not-allowed', opacity: 'disabled', transform: 'none' },
    '&[aria-busy=true]': { cursor: 'progress', opacity: 'visible' },
    '&[aria-busy=true] svg:not([data-spinner])': { display: 'none' },
    '& svg': { flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    bg: 'transparent',
    borderRadius: 'full',
    borderWidth: 'none',
    color: 'text.neutral.strong',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'control.gap',
    height: 'control',
    justifyContent: 'center',
    paddingInline: 'control.inline',
    stateLayer: 'base',
    textStyle: 'control.base',
    transitionDuration: 'press',
    transitionProperty: 'transform',
    transitionTimingFunction: 'out',
    whiteSpace: 'nowrap',
  },
  compoundVariants: [
    {
      css: { paddingInline: 'none', textStyle: 'control.icon', width: 'control.tiny' },
      shape: 'icon',
      size: 'tiny',
    },
    {
      css: { paddingInline: 'none', width: 'field' },
      shape: 'icon',
      size: 'field',
    },
    {
      css: { _hover: { color: 'text.neutral.strong' }, color: 'text.neutral' },
      shape: 'icon',
      variant: 'ghost',
    },
    {
      css: { color: 'text.danger' },
      tone: 'danger',
      variant: 'ghost',
    },
    {
      css: { bg: 'bg.danger.soft', color: 'text.on.danger.soft' },
      tone: 'danger',
      variant: 'soft',
    },
    {
      css: { bg: 'bg.danger.solid', color: 'text.on.danger.solid' },
      tone: 'danger',
      variant: 'solid',
    },
  ],
  defaultVariants: { shape: 'text', size: 'base', tone: 'neutral', variant: 'ghost' },
  variants: {
    shape: {
      icon: { paddingInline: 'none', textStyle: 'control.icon', width: 'control' },
      text: {},
    },
    size: {
      base: {},
      field: {
        borderRadius: 'field',
        cornerShape: 'squircle',
        height: 'field',
        paddingInline: 'field.inline',
        textStyle: 'label.base',
      },
      tiny: {
        '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
        height: 'control.tiny',
        paddingInline: 'control.inline.tiny',
        textStyle: 'control.tiny',
      },
    },
    tone: { danger: {}, neutral: {} },
    variant: {
      ghost: {},
      outline: { bg: 'bg.base', boxShadow: 'control.outline' },
      soft: { bg: 'bg.neutral.soft', color: 'text.on.neutral.soft' },
      solid: { bg: 'bg.neutral.solid', color: 'text.on.neutral.solid', stateLayer: 'solid' },
    },
  },
});

type Variants = NonNullable<RecipeVariantProps<typeof buttonStyle>>;

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'children' | 'className'> &
  Omit<Variants, 'shape'> & { children?: ReactNode; pending?: boolean };

export function Button({
  children,
  disabled,
  pending = false,
  size,
  tone,
  variant,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      {...props}
      aria-busy={pending || undefined}
      className={buttonStyle({ shape: 'text', size, tone, variant })}
      disabled={disabled || pending}
      focusableWhenDisabled={pending}
    >
      {pending ? (
        <>
          <Spinner />
          <PendingText>{children}</PendingText>
        </>
      ) : (
        children
      )}
    </BaseButton>
  );
}

export type IconButtonProps = Omit<ButtonProps, 'aria-label' | 'pending'> & {
  'aria-label': string;
};

export function IconButton({ size, tone, variant, ...props }: IconButtonProps) {
  return <BaseButton {...props} className={buttonStyle({ shape: 'icon', size, tone, variant })} />;
}
