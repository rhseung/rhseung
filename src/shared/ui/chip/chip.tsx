import { Toggle } from '@base-ui/react/toggle';
import type { ComponentProps } from 'react';
import { cva } from 'styled-system/css';

const chip = cva({
  base: {
    '& svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    borderWidth: 'none',
    color: 'text.on.neutral.soft',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'control.gap',
    height: 'control.tiny',
    paddingInline: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'control.tiny',
    whiteSpace: 'nowrap',
  },
  variants: {
    pressed: {
      false: {},
      true: { bg: 'bg.neutral.solid', color: 'text.on.neutral.solid', stateLayer: 'solid' },
    },
  },
});

export type ChipProps = Omit<ComponentProps<typeof Toggle>, 'className'>;

export function Chip(props: ChipProps) {
  return <Toggle {...props} className={(state) => chip({ pressed: state.pressed })} />;
}
