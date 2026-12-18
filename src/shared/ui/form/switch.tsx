import { Switch as BaseSwitch } from '@base-ui/react/switch';
import type { ComponentProps } from 'react';
import { css } from 'styled-system/css';

const styles = {
  root: css({
    _disabled: { cursor: 'not-allowed', opacity: 'disabled' },
    _focusVisible: { outline: '2px solid {colors.bg.scheme.solid}', outlineOffset: 'focus' },
    '&[data-checked]': { bg: 'bg.scheme.solid' },
    bg: 'text.neutral.strong/16',
    borderRadius: 'full',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    flex: 'none',
    height: 'switch.height',
    padding: 'switch.inset',
    transitionDuration: 'fast',
    transitionProperty: 'background-color',
    transitionTimingFunction: 'out',
    width: 'switch.width',
  }),
  thumb: css({
    '[data-checked] > &': { bg: 'text.on.scheme.solid', transform: 'translateX(16px)' },
    bg: 'bg.paper',
    borderRadius: 'full',
    boxShadow: 'rest',
    cornerShape: 'round',
    height: 'switch.thumb',
    transitionDuration: 'normal',
    transitionProperty: 'transform',
    transitionTimingFunction: 'settle',
    width: 'switch.thumb',
  }),
};

export function Switch(props: Omit<ComponentProps<typeof BaseSwitch.Root>, 'className'>) {
  return (
    <BaseSwitch.Root {...props} className={styles.root}>
      <BaseSwitch.Thumb className={styles.thumb} />
    </BaseSwitch.Root>
  );
}
