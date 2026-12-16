import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps } from 'react';
import type { RecipeVariantProps } from 'styled-system/css';
import { cva } from 'styled-system/css';

const button = cva({
  base: {
    _active: { transform: 'scale(0.96)' },
    _disabled: { cursor: 'not-allowed', opacity: 'disabled', transform: 'none' },
    '& svg': { flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    bg: 'transparent',
    borderRadius: 'full',
    borderWidth: '0',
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
  defaultVariants: { size: 'base', tone: 'neutral', variant: 'ghost' },
  variants: {
    size: {
      base: {},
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

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> &
  RecipeVariantProps<typeof button>;

export function Button({ size, tone, variant, ...props }: ButtonProps) {
  return <BaseButton {...props} className={button({ size, tone, variant })} />;
}
