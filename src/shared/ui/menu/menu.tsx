import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ComponentProps } from 'react';
import type { RecipeVariantProps } from 'styled-system/css';
import { css, cx } from 'styled-system/css';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import { option, panel } from '../panel';

const popup = cx(panel, css({ minWidth: 'var(--anchor-width)' }));

const separator = css({
  borderBlockStartStyle: 'solid',
  borderBlockStartWidth: 'hairline',
  borderColor: 'border.neutral',
  marginBlock: 'xs',
  marginInline: 'control.inline.tiny',
});

type PopupProps = Omit<ComponentProps<typeof BaseMenu.Popup>, 'className'> &
  Pick<ComponentProps<typeof BaseMenu.Positioner>, 'align' | 'side' | 'sideOffset'>;

function MenuPopup({ align = 'start', side, sideOffset = 6, ...props }: PopupProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        align={align}
        className={css({ zIndex: 'popup' })}
        side={side}
        sideOffset={sideOffset}
      >
        <BaseMenu.Popup {...props} className={popup} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

type ItemProps = Omit<ComponentProps<typeof BaseMenu.Item>, 'className'> &
  RecipeVariantProps<typeof option>;

function MenuItem({ tone, ...props }: ItemProps) {
  return <BaseMenu.Item {...props} className={option({ tone })} />;
}

function MenuSeparator() {
  return <BaseMenu.Separator className={separator} />;
}

const chevron = css({ marginInlineStart: 'auto' });

function SubmenuTrigger({
  children,
  ...props
}: Omit<ComponentProps<typeof BaseMenu.SubmenuTrigger>, 'className'>) {
  return (
    <BaseMenu.SubmenuTrigger {...props} className={option()}>
      {children}
      <ChevronRightIcon aria-hidden className={chevron} />
    </BaseMenu.SubmenuTrigger>
  );
}

function ContextMenuPopup(props: Omit<ComponentProps<typeof BaseContextMenu.Popup>, 'className'>) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className={css({ zIndex: 'popup' })}>
        <BaseContextMenu.Popup {...props} className={popup} />
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}

export const Menu = {
  Item: MenuItem,
  Popup: MenuPopup,
  Root: BaseMenu.Root,
  Separator: MenuSeparator,
  SubmenuRoot: BaseMenu.SubmenuRoot,
  SubmenuTrigger,
  Trigger: BaseMenu.Trigger,
};

export const ContextMenu = {
  Item: MenuItem,
  Popup: ContextMenuPopup,
  Root: BaseContextMenu.Root,
  Separator: MenuSeparator,
  SubmenuRoot: BaseContextMenu.SubmenuRoot,
  SubmenuTrigger,
  Trigger: BaseContextMenu.Trigger,
};
