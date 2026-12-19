import type { ReactNode } from 'react';
import { css, cx } from 'styled-system/css';
import LoaderCircleIcon from '~icons/keyline-icons/loader-circle';

const spinner = css({
  _motionReduce: { animation: 'none' },
  animation: 'spin',
  flex: 'none',
});

const shimmer = css({
  _motionReduce: { animation: 'none', bgImage: 'none', WebkitTextFillColor: 'currentColor' },
  animation: 'shimmer',
  backgroundClip: 'text',
  backgroundSize: '[200% 100%]',
  bgImage:
    'linear-gradient(90deg, color-mix(in oklab, currentcolor 50%, transparent) 35%, currentcolor 50%, color-mix(in oklab, currentcolor 50%, transparent) 65%)',
  WebkitTextFillColor: 'transparent',
});

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircleIcon aria-hidden className={cx(spinner, className)} data-spinner="" />;
}

export function PendingText({ children }: { children: ReactNode }) {
  return <span className={shimmer}>{children}</span>;
}
