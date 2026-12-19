import type { ComponentProps } from 'react';
import { css } from 'styled-system/css';
import HashIcon from '~icons/keyline-icons/hash';

type Level = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

const anchor = css({
  _hover: { color: 'text.neutral.strong' },
  ':is(h1, h2, h3, h4, h5, h6):hover > &': { opacity: 'visible' },
  '@media (hover: none)': { display: 'none' },
  '& > svg': { height: 'icon.heading', width: 'icon.heading' },
  color: 'text.neutral',
  display: 'grid',
  height: 'anchor',
  insetBlockStart: 'anchor.top',
  insetInlineEnd: 'anchor.out',
  marginInlineEnd: 'anchor.gap',
  opacity: 'hidden',
  placeItems: 'center',
  position: 'absolute',
  transitionDuration: 'fast',
  transitionProperty: 'opacity, color',
  transitionTimingFunction: 'out',
  width: 'anchor',
});

const positioned = css({ position: 'relative' });

function heading(Tag: Level) {
  return function Heading({
    children,
    className: _className,
    id,
    ...props
  }: ComponentProps<Level>) {
    if (!id || id === 'footnote-label') {
      return (
        <Tag id={id} {...props}>
          {children}
        </Tag>
      );
    }
    return (
      <Tag className={positioned} id={id} {...props}>
        <a aria-hidden className={anchor} href={`#${id}`} tabIndex={-1}>
          <HashIcon aria-hidden />
        </a>
        {children}
      </Tag>
    );
  };
}

export const headings = {
  h1: heading('h1'),
  h2: heading('h2'),
  h3: heading('h3'),
  h4: heading('h4'),
  h5: heading('h5'),
  h6: heading('h6'),
};
