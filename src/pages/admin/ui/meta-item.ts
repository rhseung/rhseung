import { cva } from 'styled-system/css';

export const metaItem = cva({
  base: {
    '&[data-popup-open]': { bg: 'bg.neutral.soft' },
    '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    borderRadius: 'field.tiny',
    color: 'inherit',
    display: 'inline-flex',
    focusRing: 'visible',
    gap: 'control.gap',
    height: 'field.tiny',
    outline: 'none',
    paddingInline: 'sm',
    stateLayer: 'base',
  },
  variants: {
    as: {
      control: { cursor: 'pointer' },
      field: { '&:has(input:focus)': { boxShadow: 'control.outline' }, cursor: 'text' },
    },
    invalid: {
      false: {},
      true: {
        _focusWithin: { bg: 'bg.danger.soft' },
        bg: 'bg.danger.soft',
        color: 'text.on.danger.soft',
      },
    },
    tight: { false: {}, true: { paddingInlineStart: 'none' } },
  },
});
