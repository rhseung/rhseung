import { Menu } from '@base-ui/react/menu';
import { Link } from '@tanstack/react-router';
import { css, cva } from 'styled-system/css';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import type { NavSection } from './nav-section';

const trigger = cva({
  base: {
    '& [data-chevron]': {
      color: 'text.neutral',
      height: 'icon.tiny',
      transitionDuration: 'normal',
      transitionProperty: 'transform',
      transitionTimingFunction: 'out',
      width: 'icon.tiny',
    },
    '&[data-popup-open] [data-chevron]': { transform: 'rotate(180deg)' },
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    color: 'text.neutral.strong',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'xs',
    height: 'control',
    paddingInlineEnd: 'sm',
    paddingInlineStart: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'nav.section',
    viewTransitionName: 'site-section',
    whiteSpace: 'nowrap',
  },
  variants: {
    tinted: {
      false: {},
      true: {
        '& [data-chevron]': { color: 'inherit' },
        bg: 'bg.scheme.deep',
        color: 'text.on.scheme.deep',
        stateLayer: 'solid',
      },
    },
  },
});

const popup = css({
  _ending: { opacity: 'hidden', transform: 'scale(.97)' },
  _starting: { opacity: 'hidden', transform: 'scale(.97)' },
  backdropBlur: 'glass',
  backdropFilter: 'auto',
  bg: 'bg.glass',
  borderRadius: 'menu',
  boxShadow: 'popup',
  cornerShape: 'round',
  display: 'grid',
  gap: 'xs',
  gridTemplateColumns: 'repeat(2, token(sizes.menu.tile.width))',
  outline: 'none',
  padding: 'xs',
  transformOrigin: 'var(--transform-origin)',
  transitionDuration: 'fast',
  transitionProperty: 'opacity, transform',
  transitionTimingFunction: 'out',
});

const tile = cva({
  base: {
    '& svg': { flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    borderRadius: 'full',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'flex',
    fontWeight: 'semibold',
    gap: 'sm',
    height: 'menu.tile.height',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b2',
    userSelect: 'none',
  },
  variants: {
    current: {
      false: { bg: 'bg.scheme.soft/64', color: 'text.on.scheme.soft', stateLayer: 'base' },
      true: { bg: 'bg.scheme.deep', color: 'text.on.scheme.deep', stateLayer: 'solid' },
    },
  },
});

export function SectionMenu({ active, sections }: { active: NavSection; sections: NavSection[] }) {
  return (
    <Menu.Root>
      <Menu.Trigger className={trigger({ tinted: active.hue !== undefined })}>
        <active.icon
          aria-hidden
          className={css({ height: 'icon', marginInlineEnd: 'xs', width: 'icon' })}
        />
        {active.label()}
        <ChevronDownIcon aria-hidden data-chevron="" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="start" className={css({ zIndex: 'popup' })} sideOffset={6}>
          <Menu.Popup className={popup}>
            {sections.map((section) => (
              <Menu.LinkItem
                aria-current={section.id === active.id ? 'page' : undefined}
                className={tile({ current: section.id === active.id })}
                closeOnClick
                data-scheme={section.hue ?? 'neutral'}
                key={section.id}
                render={<Link to={section.path} />}
              >
                <section.icon aria-hidden />
                {section.label()}
              </Menu.LinkItem>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
