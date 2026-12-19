import type { RecipeVariantProps } from 'styled-system/css';
import { css, cva } from 'styled-system/css';

export const surface = cva({
  base: {
    '&:focus-within, &:focus-visible': {
      outline: '1.5px solid {colors.bg.scheme.solid}',
      outlineOffset: 'none',
    },
    '&:has(:disabled), &[data-disabled]': { cursor: 'not-allowed', opacity: 'disabled' },
    '&:has([aria-invalid=true]), &[data-invalid]': { boxShadow: 'field.invalid' },
    '&:has([aria-invalid=true]):focus-within': { outlineColor: 'border.danger' },
    '& [data-affix]': { color: 'text.neutral', flex: 'none' },
    '& svg': { color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    borderRadius: 'field',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'sm',
    height: 'field',
    minWidth: 'zero',
    outline: 'none',
    paddingInline: 'field.inline',
    textStyle: 'field',
    transitionDuration: 'fast',
    transitionProperty: 'background-color, box-shadow',
    transitionTimingFunction: 'out',
    width: 'full',
  },
  compoundVariants: [{ css: { borderRadius: 'full', cornerShape: 'round' }, shape: 'round' }],
  defaultVariants: { layout: 'line', shape: 'field', size: 'base', variant: 'soft' },
  variants: {
    layout: {
      area: {
        alignItems: 'stretch',
        flexDirection: 'column',
        gap: 'none',
        height: 'auto',
        minHeight: 'field.area',
      },
      chips: {
        flexWrap: 'wrap',
        gap: 'xs',
        height: 'auto',
        minHeight: 'field',
        paddingBlock: 'chip.inset',
        paddingInlineStart: 'chip.inset',
      },
      line: {},
    },
    shape: { field: {}, round: {} },
    size: {
      base: {},
      tiny: {
        '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
        borderRadius: 'field.tiny',
        gap: 'control.gap',
        height: 'field.tiny',
        paddingInline: 'field.inline.tiny',
        textStyle: 'body.b3',
      },
    },
    variant: {
      ghost: {
        '&:is(:hover, [data-popup-open])': { bg: 'bg.neutral.soft' },
        bg: 'transparent',
      },
      soft: { bg: 'bg.neutral.soft' },
    },
  },
});

export type SurfaceProps = NonNullable<RecipeVariantProps<typeof surface>>;

export const control = css({
  _placeholder: { color: 'text.placeholder' },
  bg: 'transparent',
  color: 'inherit',
  flex: '1',
  font: 'inherit',
  letterSpacing: 'inherit',
  minWidth: 'zero',
  outline: 'none',
});
