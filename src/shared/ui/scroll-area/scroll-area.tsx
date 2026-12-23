import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area';
import type { ReactNode, Ref } from 'react';
import { css, cx } from 'styled-system/css';

const fade = 'var(--scroll-fade, 16px)';

const styles = {
  bar: css({
    '&[data-hovering], &[data-scrolling]': { opacity: 'visible' },
    display: 'flex',
    insetBlock: 'xs',
    insetInlineEnd: 'scroll.inset',
    opacity: 'hidden',
    position: 'absolute',
    transitionDuration: 'normal',
    transitionProperty: 'opacity',
    width: 'scroll.bar',
  }),
  root: css({ minHeight: 'zero', position: 'relative' }),
  thumb: css({ bg: 'text.neutral.strong/25', borderRadius: 'full', width: 'full' }),
  viewport: css({
    height: 'full',
    maskImage: `[linear-gradient(to bottom, transparent 0, #000 min(${fade}, var(--scroll-area-overflow-y-start, 0px)), #000 calc(100% - min(${fade}, var(--scroll-area-overflow-y-end, 0px))), transparent 100%)]`,
    maxHeight: 'inherit',
    outline: 'none',
    overscrollBehavior: 'contain',
  }),
};

export function ScrollArea({
  children,
  className,
  viewportRef,
}: {
  children: ReactNode;
  className?: string;
  viewportRef?: Ref<HTMLDivElement>;
}) {
  return (
    <BaseScrollArea.Root className={cx(styles.root, className)}>
      <BaseScrollArea.Viewport className={styles.viewport} ref={viewportRef}>
        {children}
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar className={styles.bar} orientation="vertical">
        <BaseScrollArea.Thumb className={styles.thumb} />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
}
