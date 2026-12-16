import type { Root } from 'hast';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { css } from 'styled-system/css';

const prose = css({
  '& :is(h1, h2, h3, h4, h5, h6)': { color: 'text.neutral.strong', scrollMarginTop: 'lg' },
  '& :is(h1, h2, h3, h4, h5, h6) code': {
    bg: 'transparent',
    padding: 'none',
    textStyle: 'prose.headingCode',
  },
  '& :is(h5, h6)': { textStyle: 'prose.h5' },
  '& :is(li + li, li > * + *, blockquote > * + *)': { marginBlockStart: 'sm' },
  '& :is(ol, ul)': { paddingInlineStart: 'lg' },
  '& :is(strong, b) > code': { fontWeight: 'semibold' },
  '& :not(pre) > code': {
    bg: 'text.neutral.strong/7',
    borderRadius: 'code',
    boxDecorationBreak: 'clone',
    overflowWrap: 'anywhere',
    paddingBlockEnd: 'code.bottom',
    paddingBlockStart: 'code.top',
    paddingInline: 'code.inline',
    textStyle: 'prose.code',
  },
  '& > :is(h1, h2, h3, h4, h5, h6) + :is(h1, h2, h3, h4, h5, h6)': { marginBlockStart: 'heading' },
  '& > :is(h1, h2, h3, h4, h5, h6) + :not(h1, h2, h3, h4, h5, h6)': { marginBlockStart: 'heading' },
  '& > :not(h1, h2, h3, h4, h5, h6) + :is(h1, h2)': { marginBlockStart: 'prose.section' },
  '& > :not(h1, h2, h3, h4, h5, h6) + :is(h3, h4, h5, h6)': {
    marginBlockStart: 'prose.subsection',
  },
  '& > :not(h1, h2, h3, h4, h5, h6) + :not(h1, h2, h3, h4, h5, h6)': { marginBlockStart: 'row' },
  '& > hr': { bg: 'border.neutral', borderWidth: 'none', height: 'hairline' },
  '& a:not([class])': {
    _hover: { textDecorationColor: 'currentColor' },
    fontWeight: 'medium',
    textDecorationColor: 'text.neutral.strong/40',
    textDecorationLine: 'underline',
    textDecorationThickness: '0.075em',
    textUnderlineOffset: '0.22em',
  },
  '& blockquote': {
    borderInlineStartColor: 'border.neutral',
    borderInlineStartStyle: 'solid',
    borderInlineStartWidth: 'quote',
    color: 'text.neutral',
    paddingInlineStart: 'md',
  },
  '& h1': { textStyle: 'prose.h1' },
  '& h2': { textStyle: 'prose.h2' },
  '& h3': { textStyle: 'prose.h3' },
  '& h4': { textStyle: 'prose.h4' },
  '& ol': { listStyleType: 'decimal' },
  '& ol > li::marker': { color: 'text.neutral' },
  '& strong': { fontWeight: 'bold' },
  '& ul': { listStyleType: 'disc' },
  '& ul > li::marker': { color: 'border.neutral.strong' },
  '& ul ul': { listStyleType: 'circle' },
  color: 'text.neutral.strong',
  minWidth: 'zero',
  textStyle: 'prose.body',
});

export function Markdown({ tree }: { tree: Root }) {
  return <div className={prose}>{toJsxRuntime(tree, { Fragment, jsx, jsxs })}</div>;
}
