import { css, cva } from 'styled-system/css';

export const panel = css({
  _ending: { opacity: 'hidden', transform: 'scale(0.96)' },
  _starting: { opacity: 'hidden', transform: 'scale(0.96)' },
  bg: 'bg.surface',
  borderRadius: 'panel',
  boxShadow: 'popup',
  display: 'flex',
  flexDirection: 'column',
  outline: 'none',
  padding: 'xs',
  transformOrigin: 'var(--transform-origin)',
  transitionDuration: 'fast',
  transitionProperty: 'opacity, transform',
  transitionTimingFunction: 'out',
});

export const option = cva({
  base: {
    '& [data-check]': { color: 'text.scheme', marginInlineStart: 'auto' },
    '&[data-disabled]': {
      '& *': { color: 'inherit' },
      color: 'text.placeholder',
      cursor: 'default',
    },
    '& svg': { color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' },
    '& svg[data-scheme]': { color: 'text.scheme' },
    alignItems: 'center',
    borderRadius: 'field',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'option.gap',
    lineHeight: 'dense',
    minHeight: 'option',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'body.b3',
    userSelect: 'none',
  },
  defaultVariants: { tone: 'neutral' },
  variants: {
    tone: {
      danger: { '& svg': { color: 'text.danger' }, color: 'text.danger' },
      neutral: {},
    },
  },
});

export const separator = css({
  borderBlockStartStyle: 'solid',
  borderBlockStartWidth: 'hairline',
  borderColor: 'border.neutral',
  marginBlock: 'xs',
  marginInline: 'control.inline.tiny',
});
