import { Dialog as BaseDialog } from '@base-ui/react/dialog';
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

const viewport = css({
  display: 'grid',
  inset: 'none',
  padding: 'md',
  placeItems: 'center',
  position: 'fixed',
  zIndex: 'overlay',
});

const popup = css({
  _ending: { opacity: 'hidden', transform: 'scale(0.96)' },
  _starting: { opacity: 'hidden', transform: 'scale(0.96)' },
  bg: 'bg.surface',
  borderRadius: 'container',
  boxShadow: 'popup',
  display: 'flex',
  flexDirection: 'column',
  gap: 'sm',
  maxWidth: 'dialog',
  outline: 'none',
  padding: 'dialog.inset',
  transitionDuration: 'normal',
  transitionProperty: 'opacity, transform',
  transitionTimingFunction: 'out',
  width: 'full',
});

const title = css({ color: 'text.neutral.strong', textStyle: 'headline.h6' });

const description = css({ textStyle: 'body.b3' });

const actions = css({
  display: 'flex',
  gap: 'sm',
  justifyContent: 'flex-end',
  paddingBlockStart: 'dialog.actions',
});

type PopupProps = Omit<ComponentProps<typeof BaseDialog.Popup>, 'className'>;

function DialogPopup(props: PopupProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={backdrop} />
      <BaseDialog.Viewport className={viewport}>
        <BaseDialog.Popup {...props} className={popup} />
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
