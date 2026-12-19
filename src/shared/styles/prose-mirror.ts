import type { GlobalStyleObject } from '@pandacss/dev';

export const proseMirrorKeyframes = {
  'prose-mirror-blink': { to: { visibility: 'hidden' } },
} as const;

export const proseMirrorCss: GlobalStyleObject = {
  '.ProseMirror': {
    fontFeatureSettings: '"liga" 0',
    fontVariantLigatures: 'none',
    overflowWrap: 'break-word',
    position: 'relative',
    whiteSpace: 'break-spaces',
  },
  '.ProseMirror-focused .ProseMirror-gapcursor': { display: 'block' },
  '.ProseMirror-gapcursor': {
    display: 'none',
    margin: 'none',
    pointerEvents: 'none',
    position: 'absolute',
  },
  '.ProseMirror-gapcursor::after': {
    animation: 'prose-mirror-blink 1.1s steps(2, start) infinite',
    borderTopColor: 'text.neutral.strong',
    borderTopWidth: 'hairline',
    content: '""',
    display: 'block',
    position: 'absolute',
    top: '-2px',
    width: '20px',
  },
  '.ProseMirror-hideselection :is(input, textarea)': { caretColor: 'auto' },
  '.ProseMirror-hideselection *': { caretColor: 'transparent' },
  '.ProseMirror-hideselection *::selection': { bg: 'transparent' },
  '.ProseMirror [contenteditable="false"]': { whiteSpace: 'normal' },
  '.ProseMirror [contenteditable="false"] [contenteditable="true"]': { whiteSpace: 'pre-wrap' },
  '.ProseMirror pre': { whiteSpace: 'pre-wrap' },
  'img.ProseMirror-separator': {
    borderWidth: 'none !important',
    display: 'inline !important',
    height: 'zero !important',
    margin: 'none !important',
    width: 'zero !important',
  },
};
