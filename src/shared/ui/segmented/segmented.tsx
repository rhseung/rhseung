import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import type { ReactNode } from 'react';
import { css, cva } from 'styled-system/css';

const group = css({
  bg: 'bg.neutral.soft',
  borderRadius: 'full',
  cornerShape: 'round',
  display: 'inline-flex',
  gap: 'segment.gap',
  maxWidth: 'full',
  overflowX: 'auto',
  padding: 'segment.inset',
  scrollbarWidth: 'none',
});

const segment = cva({
  base: {
    _hover: { color: 'text.neutral.strong' },
    alignItems: 'center',
    bg: 'transparent',
    borderRadius: 'full',
    borderWidth: '0',
    color: 'text.neutral',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    flex: 'none',
    gap: 'control.gap',
    height: 'control.tiny',
    paddingInline: 'control.inline.tiny',
    textStyle: 'control.base',
    whiteSpace: 'nowrap',
  },
  variants: {
    pressed: {
      false: {},
      true: { bg: 'bg.segment', boxShadow: 'segment', color: 'text.neutral.strong' },
    },
  },
});

export interface SegmentedItem<Value extends string> {
  label: ReactNode;
  value: Value;
}

export interface SegmentedProps<Value extends string> {
  'aria-label': string;
  items: readonly SegmentedItem<Value>[];
  onValueChange: (value: Value) => void;
  value: Value;
}

export function Segmented<Value extends string>({
  items,
  onValueChange,
  value,
  ...props
}: SegmentedProps<Value>) {
  return (
    <ToggleGroup<Value>
      {...props}
      className={group}
      onValueChange={([picked]) => picked !== undefined && onValueChange(picked)}
      value={[value]}
    >
      {items.map((item) => (
        <Toggle<Value>
          className={(state) => segment({ pressed: state.pressed })}
          key={item.value}
          value={item.value}
        >
          {item.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
