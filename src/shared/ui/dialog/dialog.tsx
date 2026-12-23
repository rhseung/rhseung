import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ComponentProps } from 'react';
import { css, cva } from 'styled-system/css';
import { backdrop } from '../backdrop';

const viewport = css({
  display: 'grid',
  inset: 'none',
  padding: 'md',
  placeItems: 'center',
  position: 'fixed',
  zIndex: 'overlay',
});

const popup = cva({
  base: {
    _ending: { opacity: 'hidden', transform: 'scale(0.96)' },
    _starting: { opacity: 'hidden', transform: 'scale(0.96)' },
    '&::after': {
      bg: 'bg.backdrop',
      borderRadius: 'inherit',
      content: '""',
      cornerShape: 'inherit',
      inset: 'none',
      opacity: 'hidden',
      pointerEvents: 'none',
      position: 'absolute',
      transitionDuration: 'normal',
      transitionProperty: 'opacity',
      transitionTimingFunction: 'out',
    },
    '&[data-nested-dialog-open]::after': { opacity: 'visible' },
    bg: 'bg.surface',
    borderRadius: '3xl',
    boxShadow: 'popup',
    display: 'flex',
    flexDirection: 'column',
    gap: 'stack',
    maxHeight: 'full',
    maxWidth: 'dialog',
    outline: 'none',
    overflow: 'hidden',
    padding: 'dialog.inset',
    position: 'relative',
    transitionDuration: 'normal',
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: 'out',
    width: 'full',
  },
  defaultVariants: { size: 'base' },
  variants: { size: { base: {}, form: { gap: 'field.stack', maxWidth: 'dialog.form' } } },
});

const title = css({ color: 'text.neutral.strong', textStyle: 'headline.h6' });

const description = css({ textStyle: 'body.b3' });

const actions = css({
  bg: 'bg.block',
  boxShadow: 'divider.top',
  display: 'flex',
  flex: 'none',
  gap: 'sm',
  justifyContent: 'flex-end',
  marginBlockEnd: '-dialog.inset',
  marginBlockStart: 'xs',
  marginInline: '-dialog.inset',
  paddingBlock: 'dialog.actions',
  paddingInline: 'dialog.inset',
});

type PopupProps = Omit<ComponentProps<typeof BaseDialog.Popup>, 'className'> & {
  size?: 'base' | 'form';
};

function DialogPopup({ size, ...props }: PopupProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={backdrop} />
      <BaseDialog.Viewport className={viewport}>
        <BaseDialog.Popup {...props} className={popup({ size })} />
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

function DialogTitle(props: Omit<ComponentProps<typeof BaseDialog.Title>, 'className'>) {
  return <BaseDialog.Title {...props} className={title} />;
}

function DialogDescription(
  props: Omit<ComponentProps<typeof BaseDialog.Description>, 'className'>,
) {
  return <BaseDialog.Description {...props} className={description} />;
}

function DialogActions(props: Omit<ComponentProps<'footer'>, 'className'>) {
  return <footer {...props} className={actions} />;
}

export const Dialog = {
  Actions: DialogActions,
  Close: BaseDialog.Close,
  Description: DialogDescription,
  Popup: DialogPopup,
  Root: BaseDialog.Root,
  Title: DialogTitle,
  Trigger: BaseDialog.Trigger,
};
