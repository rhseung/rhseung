import type { ComponentProps } from 'react';
import { css } from 'styled-system/css';

const kbd = css({
  '&::before': { alignSelf: 'flex-end', content: '""' },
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
  verticalAlign: '[calc(0.5cap - token(sizes.kbd) / 2)]',
});

const face = css({ textStyle: 'kbd' });

export function Kbd({ children, ...props }: Omit<ComponentProps<'kbd'>, 'className'>) {
  return (
    <kbd {...props} className={kbd}>
      <span className={face}>{children}</span>
    </kbd>
  );
}
