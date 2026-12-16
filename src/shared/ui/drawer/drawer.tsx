import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import type { ComponentProps } from 'react';
import { css } from 'styled-system/css';

const backdrop = css({
  _ending: { opacity: 'hidden' },
  _starting: { opacity: 'hidden' },
  bg: 'bg.backdrop',
  inset: 'none',
  position: 'fixed',
  transitionDuration: 'normal',
  transitionProperty: 'opacity',
  transitionTimingFunction: 'out',
  zIndex: 'overlay',
});

const popup = css({
  _ending: { transform: 'var(--drawer-hidden)' },
  _starting: { transform: 'var(--drawer-hidden)' },
  _swiping: { transitionDuration: 'instant' },
  '&[data-swipe-direction=down]': {
    '--drawer-hidden': 'translateY(100%)',
    borderTopRadius: 'sheet',
    boxShadow: 'sheet',
    insetBlockEnd: 'none',
    insetInline: 'none',
    paddingBlockEnd: 'sheet.end',
    transform: 'translateY(var(--drawer-swipe-movement-y, 0px))',
  },
  '&[data-swipe-direction=right]': {
    '--drawer-hidden': 'translateX(calc(100% + {spacing.sm}))',
    borderRadius: 'container',
    insetBlock: 'sm',
    insetInlineEnd: 'sm',
    maxWidth: 'drawer.max',
    transform: 'translateX(var(--drawer-swipe-movement-x, 0px))',
    width: 'drawer',
  },
  bg: 'bg.surface',
  boxShadow: 'popup',
  display: 'flex',
  flexDirection: 'column',
  outline: 'none',
  padding: 'sm',
  position: 'fixed',
  transitionDuration: 'slow',
  transitionProperty: 'transform',
  transitionTimingFunction: 'out',
  zIndex: 'overlay',
});

const grab = css({
  '[data-swipe-direction=right] &': { display: 'none' },
  bg: 'border.neutral.strong',
  borderRadius: 'grab',
  flex: 'none',
  height: 'grab.height',
  marginBlockEnd: 'sheet.grab',
  marginBlockStart: 'xs',
  marginInline: 'auto',
  width: 'grab.width',
});

const title = css({
  color: 'text.neutral.strong',
  paddingBlock: 'sm',
  paddingInline: 'control.inline.tiny',
  textStyle: 'headline.h6',
});

type PopupProps = Omit<ComponentProps<typeof BaseDrawer.Popup>, 'className'>;

function DrawerPopup({ children, ...props }: PopupProps) {
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className={backdrop} />
      <BaseDrawer.Popup {...props} className={popup}>
        <div aria-hidden className={grab} />
        {children}
      </BaseDrawer.Popup>
    </BaseDrawer.Portal>
  );
}

function DrawerTitle(props: Omit<ComponentProps<typeof BaseDrawer.Title>, 'className'>) {
  return <BaseDrawer.Title {...props} className={title} />;
}

export const Drawer = {
  Close: BaseDrawer.Close,
  Popup: DrawerPopup,
  Root: BaseDrawer.Root,
  Title: DrawerTitle,
  Trigger: BaseDrawer.Trigger,
};
