import type { GlobalStyleObject } from '@pandacss/dev';

export const pageTransitionKeyframes = {
  'page-enter': { from: { opacity: '0', transform: 'scale(.98)' } },
  'page-leave': { to: { opacity: '0', transform: 'var(--page-to)' } },
  'page-settle': { from: { opacity: '0', transform: 'var(--page-from)' } },
};

const pageOld = 'html:not(:active-view-transition-type(theme))::view-transition-old(root)';
const pageNew = 'html:not(:active-view-transition-type(theme))::view-transition-new(root)';
const themeRoot =
  'html:active-view-transition-type(theme)::view-transition-old(root), html:active-view-transition-type(theme)::view-transition-new(root)';

export const pageTransitionCss: GlobalStyleObject = {
  '::view-transition-group(site-section)': {
    animationDuration: '300ms',
    animationTimingFunction: '{easings.settle}',
  },
  '::view-transition-new(site-section), ::view-transition-old(site-section)': {
    height: '100%',
    objectFit: 'none',
    objectPosition: 'left center',
  },
  ':root': { '--page-from': 'scale(.98)', '--page-to': 'scale(1)' },
  '@media (prefers-reduced-motion: reduce)': {
    '::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*)': {
      animation: 'none !important',
    },
    '[data-page-body]': { animation: 'none !important' },
  },
  'html:active-view-transition-type(ahead)': {
    '--page-from': 'translateX(12px)',
    '--page-to': 'translateX(-12px)',
  },
  'html:active-view-transition-type(back)': {
    '--page-from': 'translateX(-12px)',
    '--page-to': 'translateX(12px)',
  },
  'html:active-view-transition-type(down)': {
    '--page-from': 'translateY(12px)',
    '--page-to': 'translateY(-12px)',
  },
  'html:active-view-transition-type(theme) [data-view-transition]': {
    viewTransitionName: 'none !important',
  },
  'html:active-view-transition-type(up, down)::view-transition-group(site-section), html:active-view-transition-type(up, down)::view-transition-new(site-section)':
    { animation: 'none' },
  'html:active-view-transition-type(up, down)::view-transition-old(site-section)': {
    animation: 'none',
    opacity: '0',
  },
  'html:active-view-transition-type(up)': {
    '--page-from': 'translateY(-12px)',
    '--page-to': 'translateY(12px)',
  },
  'html:not([data-loaded]) [data-page-body]': {
    animation: 'page-enter 420ms {easings.settle} both',
  },
  [pageNew]: { animation: 'page-settle {durations.slow} {easings.settle} 40ms both' },
  [pageOld]: { animation: 'page-leave 140ms {easings.exit} both' },
  [themeRoot]: { animationDuration: '320ms', animationTimingFunction: '{easings.out}' },
};
