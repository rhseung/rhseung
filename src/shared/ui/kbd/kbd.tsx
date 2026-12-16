import type { ComponentProps } from 'react';
import { css } from 'styled-system/css';

const kbd = css({
  alignItems: 'center',
  bg: 'text.neutral.strong/10',
  borderRadius: 'indicator',
  color: 'inherit',
  display: 'inline-flex',
  height: 'kbd',
  justifyContent: 'center',
  minWidth: 'kbd',
  paddingInline: 'xs',
  textStyle: 'kbd',
});

export function Kbd(props: Omit<ComponentProps<'kbd'>, 'className'>) {
  return <kbd {...props} className={kbd} />;
}
