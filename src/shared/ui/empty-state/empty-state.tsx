import type { ReactNode } from 'react';
import { css } from 'styled-system/css';
import type { Icon } from '@/shared/config/registries/section';

const styles = {
  icon: css({
    '& > svg': { height: 'icon', width: 'icon' },
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    color: 'text.neutral',
    cornerShape: 'round',
    display: 'grid',
    height: 'control.touch',
    justifyContent: 'center',
    width: 'control.touch',
  }),
  message: css({ textAlign: 'center', textStyle: 'body.b2' }),
  root: css({
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: 'stack',
    paddingBlock: 'xxl',
  }),
};

export function EmptyState({
  action,
  children,
  icon: ItemIcon,
}: {
  action?: ReactNode;
  children: ReactNode;
  icon?: Icon;
}) {
  return (
    <div className={styles.root}>
      {ItemIcon ? (
        <span aria-hidden className={styles.icon}>
          <ItemIcon />
        </span>
      ) : null}
      <p className={styles.message}>{children}</p>
      {action}
    </div>
  );
}
