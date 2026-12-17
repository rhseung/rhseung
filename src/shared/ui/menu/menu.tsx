import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ComponentProps } from 'react';
import type { RecipeVariantProps } from 'styled-system/css';
import { css, cva } from 'styled-system/css';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';

const popup = css({
  _ending: { opacity: 'hidden', transform: 'scale(0.96)' },
  _starting: { opacity: 'hidden', transform: 'scale(0.96)' },
  bg: 'bg.surface',
  borderRadius: 'lg',
  boxShadow: 'popup',
  display: 'flex',
  flexDirection: 'column',
  minWidth: 'var(--anchor-width)',
  outline: 'none',
  padding: 'xs',
  transformOrigin: 'var(--transform-origin)',
  transitionDuration: 'fast',
  transitionProperty: 'opacity, transform',
  transitionTimingFunction: 'out',
});

const item = cva({
  base: {
    '& svg': { color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' },
    '& svg[data-scheme]': { color: 'text.scheme' },
    alignItems: 'center',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'option.gap',
    minHeight: 'option',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'body.b3',
    userSelect: 'none',
  },
  defaultVariants: { tone: 'neutral' },
  variants: {
    tone: {
      danger: { '& svg': { color: 'text.danger' }, color: 'text.danger' },
      neutral: {},
    },
  },
});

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
  RecipeVariantProps<typeof item>;

function MenuItem({ tone, ...props }: ItemProps) {
  return <BaseMenu.Item {...props} className={item({ tone })} />;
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
    <BaseMenu.SubmenuTrigger {...props} className={item()}>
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
