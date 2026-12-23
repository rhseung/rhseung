import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ComponentProps } from 'react';
import type { RecipeVariantProps } from 'styled-system/css';
import { css, cx } from 'styled-system/css';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import { option, panel, separator } from '../panel';
import { ScrollArea } from '../scroll-area';

const popup = cx(panel, css({ minWidth: 'var(--anchor-width)' }));

const filterPopup = cx(
  panel,
  css({
    '& [role=menuitemcheckbox]': { smDown: { fontSize: 'h6', minHeight: '[38px]' } },
    maxHeight: 'var(--available-height)',
    smDown: { width: 'var(--available-width)' },
    width: 'filter',
  }),
);

const scroll = css({ display: 'flex', flexDirection: 'column' });

type PopupProps = Omit<ComponentProps<typeof BaseMenu.Popup>, 'className'> &
  Pick<ComponentProps<typeof BaseMenu.Positioner>, 'align' | 'side' | 'sideOffset'> & {
    size?: 'base' | 'filter';
  };

function MenuPopup({
  align = 'start',
  children,
  side,
  sideOffset = 6,
  size = 'base',
  ...props
}: PopupProps) {
  const filter = size === 'filter';
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        align={align}
        className={css({ zIndex: 'popup' })}
        collisionPadding={filter ? 24 : 5}
        side={side}
        sideOffset={sideOffset}
      >
        <BaseMenu.Popup {...props} className={filter ? filterPopup : popup}>
          {filter ? <ScrollArea className={scroll}>{children}</ScrollArea> : children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

const label = css({
  color: 'text.neutral',
  lineHeight: 'denseMeta',
  paddingBlockEnd: 'xs',
  paddingBlockStart: 'sm',
  paddingInline: 'control.inline.tiny',
  textStyle: 'meta.c1',
});

function MenuCheckboxItem(props: Omit<ComponentProps<typeof BaseMenu.CheckboxItem>, 'className'>) {
  return <BaseMenu.CheckboxItem {...props} className={option()} />;
}

function MenuGroupLabel(props: Omit<ComponentProps<typeof BaseMenu.GroupLabel>, 'className'>) {
  return <BaseMenu.GroupLabel {...props} className={label} />;
}

type ItemProps = Omit<ComponentProps<typeof BaseMenu.Item>, 'className'> &
  RecipeVariantProps<typeof option>;

function MenuItem({ tone, ...props }: ItemProps) {
  return <BaseMenu.Item {...props} className={option({ tone })} />;
}

const inlineItem = css({
  '&[data-highlighted]': { color: 'text.neutral.strong' },
  '& svg': { height: 'icon.chip', width: 'icon.chip' },
  alignItems: 'center',
  borderRadius: 'full',
  color: 'text.neutral',
  cornerShape: 'round',
  cursor: 'pointer',
  display: 'inline-flex',
  gap: 'xs',
  height: 'control.tiny',
  lineHeight: 'denseMeta',
  outline: 'none',
  paddingInline: 'control.inline.tiny',
  smDown: {
    _after: {
      content: '""',
      insetBlockEnd: '-toc.item',
      insetBlockStart: '-block.copy',
      insetInline: 'none',
      position: 'absolute',
    },
  },
  stateLayer: 'base',
  textStyle: 'meta.c1',
  userSelect: 'none',
});

function MenuInlineItem(props: Omit<ComponentProps<typeof BaseMenu.Item>, 'className'>) {
  return <BaseMenu.Item {...props} className={inlineItem} />;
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
  CheckboxItem: MenuCheckboxItem,
  Group: BaseMenu.Group,
  GroupLabel: MenuGroupLabel,
  InlineItem: MenuInlineItem,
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
