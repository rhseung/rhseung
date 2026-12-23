import { css } from 'styled-system/css';

export const backdrop = css({
  _ending: { opacity: 'hidden' },
  _starting: { opacity: 'hidden' },
  backdropBlur: 'backdrop',
  backdropFilter: 'auto',
  bg: 'bg.backdrop',
  inset: 'none',
  position: 'fixed',
  transitionDuration: 'normal',
  transitionProperty: 'opacity',
  transitionTimingFunction: 'out',
  zIndex: 'overlay',
});
