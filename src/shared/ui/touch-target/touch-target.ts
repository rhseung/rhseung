import { css } from 'styled-system/css';

export const touchTarget = css({
  position: 'relative',
  smDown: {
    _after: {
      content: '""',
      insetBlock: '[calc((100% - max(100%, token(sizes.control.touch))) / 2)]',
      insetInline: '[calc((100% - max(100%, token(sizes.control.touch))) / 2)]',
      position: 'absolute',
    },
  },
});
