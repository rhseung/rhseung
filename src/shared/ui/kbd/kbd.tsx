import type { ComponentProps } from 'react';
import { css } from 'styled-system/css';

const kbd = css({
  alignItems: 'center',
  bg: { _dark: 'text.neutral.strong/12', base: 'bg.surface' },
  borderRadius: 'xs',
  boxShadow: 'keycap',
  color: 'text.neutral.strong',
  display: 'inline-flex',
  height: 'kbd',
  justifyContent: 'center',
  minWidth: 'kbd',
  paddingInline: 'xs',
  textStyle: 'kbd',
  verticalAlign: 'text-bottom',
});

export function Kbd(props: Omit<ComponentProps<'kbd'>, 'className'>) {
  return <kbd {...props} className={kbd} />;
}
