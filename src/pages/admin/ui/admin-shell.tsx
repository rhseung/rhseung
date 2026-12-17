import { Menu } from '@base-ui/react/menu';
import { Link, useMatches, useParams } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { css, cva, cx } from 'styled-system/css';
import ArrowUpRightIcon from '~icons/keyline-icons/arrow-up-right';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import SquarePenIcon from '~icons/keyline-icons/square-pen';
import { m } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/button';
import { ThemeToggle } from '@/shared/ui/theme-toggle';
import { Tooltip, TooltipProvider } from '@/shared/ui/tooltip';
import type { AdminKindId } from '../model/kinds';
import { adminKindIds, adminKinds, isAdminKind } from '../model/kinds';

const styles = {
  actions: css({ alignItems: 'center', display: 'inline-flex', marginInlineEnd: '-sm' }),
  column: css({ display: 'flex', flexDirection: 'column', maxWidth: 'page', width: 'full' }),
  crumb: css({
    alignItems: 'center',
    display: 'flex',
    gap: 'xs',
    minWidth: 'zero',
    smDown: { display: 'none' },
  }),
  crumbText: css({
    color: 'text.neutral',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textStyle: 'nav.name',
    whiteSpace: 'nowrap',
  }),
  item: css({
    '&:is([aria-current=page], [data-highlighted]) svg': { color: 'text.neutral.strong' },
    '&[aria-current=page]': { fontWeight: 'semibold' },
    '& svg': { color: 'text.neutral', height: 'icon', width: 'icon' },
    alignItems: 'center',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'sm',
    height: 'control',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'body.b2',
    userSelect: 'none',
  }),
  location: css({ alignItems: 'center', display: 'flex', gap: 'xs', minWidth: 'zero' }),
  main: css({ display: 'flex', flexDirection: 'column' }),
  name: css({ color: 'text.neutral.strong', textStyle: 'nav.name' }),
  nav: css({
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    marginBlockEnd: 'page.nav',
    smDown: { marginBlockEnd: 'page.nav.compact' },
  }),
  page: css({
    alignItems: 'center',
    bg: 'bg.base',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'screen',
    paddingBlockEnd: 'xxl',
    paddingBlockStart: 'page.top',
    paddingInline: 'page.side',
  }),
  popup: css({
    _ending: { opacity: 'hidden', transform: 'scale(.97)' },
    _starting: { opacity: 'hidden', transform: 'scale(.97)' },
    bg: 'bg.surface',
    borderRadius: 'lg',
    boxShadow: 'popup',
    minWidth: 'menu',
    outline: 'none',
    padding: 'xs',
    transformOrigin: 'var(--transform-origin)',
    transitionDuration: 'fast',
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: 'out',
  }),
  separator: css({
    borderBlockStartColor: 'border.neutral',
    borderBlockStartWidth: 'hairline',
    marginBlock: 'xs',
    marginInline: 'control.inline.tiny',
  }),
  slash: css({ color: 'text.neutral', flex: 'none', height: 'icon.tiny', width: 'icon.tiny' }),
  triggerIcon: css({ height: 'icon', marginInlineEnd: 'xs', width: 'icon' }),
  wide: css({ xl: { maxWidth: 'page.wide' } }),
};

const trigger = cva({
  base: {
    '& [data-chevron]': { color: 'text.neutral', height: 'icon.tiny', width: 'icon.tiny' },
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

function crumbOf(data: unknown) {
  return typeof data === 'object' &&
    data !== null &&
    'crumb' in data &&
    typeof data.crumb === 'string'
    ? data.crumb
    : undefined;
}

function KindMenu({ active }: { active: AdminKindId | undefined }) {
  const current = active ? adminKinds[active] : undefined;
  const ActiveIcon = current?.icon ?? SquarePenIcon;
  const groups = (['content', 'settings'] as const).map((group) =>
    adminKindIds.filter((kind) => adminKinds[kind].group === group),
  );
  return (
    <Menu.Root>
      <Menu.Trigger className={trigger({ tinted: current?.hue !== undefined })}>
        <ActiveIcon aria-hidden className={styles.triggerIcon} />
        {current ? current.label() : m.admin_title()}
        <ChevronDownIcon aria-hidden data-chevron="" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="start" className={css({ zIndex: 'popup' })} sideOffset={6}>
          <Menu.Popup className={styles.popup}>
            <Menu.LinkItem
              aria-current={active ? undefined : 'page'}
              className={styles.item}
              closeOnClick
              render={<Link to="/admin" />}
            >
              <SquarePenIcon aria-hidden />
              {m.admin_overview()}
            </Menu.LinkItem>
            {groups.map((kinds) => (
              <Menu.Group key={kinds[0]}>
                <Menu.Separator className={styles.separator} />
                {kinds.map((kind) => {
                  const { icon: Icon, label } = adminKinds[kind];
                  return (
                    <Menu.LinkItem
                      aria-current={kind === active ? 'page' : undefined}
                      className={styles.item}
                      closeOnClick
                      key={kind}
                      render={<Link params={{ kind }} to="/admin/$kind" />}
                    >
                      <Icon aria-hidden />
                      {label()}
                    </Menu.LinkItem>
                  );
                })}
              </Menu.Group>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function publicPath(kind: AdminKindId | undefined, slug: string | undefined) {
  switch (kind) {
    case 'notes':
    case 'posts':
    case 'projects': {
      return slug ? `/${kind}/${slug}` : `/${kind}`;
    }
    case 'career':
    case 'research': {
      return `/${kind}`;
    }
    default: {
      return '/';
    }
  }
}

export function AdminShell({ children }: { children: ReactNode }) {
  const params = useParams({ strict: false });
  const kind = params.kind !== undefined && isAdminKind(params.kind) ? params.kind : undefined;
  const wide = useMatches({ select: (matches) => matches.some((match) => match.staticData.wide) });
  const crumb = useMatches({
    select: (matches) => matches.map((match) => crumbOf(match.loaderData)).findLast(Boolean),
  });
  return (
    <TooltipProvider>
      <div
        className={styles.page}
        data-scheme={kind ? (adminKinds[kind].hue ?? 'neutral') : 'neutral'}
      >
        <div className={cx(styles.column, wide && styles.wide)}>
          <header className={styles.nav}>
            <nav aria-label={m.nav_location()} className={styles.location}>
              <Link className={styles.name} to="/admin">
                {m.site_name()}
              </Link>
              <ChevronRightIcon aria-hidden className={styles.slash} />
              <KindMenu active={kind} />
              {crumb ? (
                <span className={styles.crumb}>
                  <ChevronRightIcon aria-hidden className={styles.slash} />
                  <span aria-current="page" className={styles.crumbText}>
                    {crumb}
                  </span>
                </span>
              ) : null}
            </nav>
            <div className={styles.actions}>
              <Tooltip label={m.admin_view_site()}>
                <IconButton
                  aria-label={m.admin_view_site()}
                  nativeButton={false}
                  render={<a href={publicPath(kind, params.slug)} />}
                >
                  <ArrowUpRightIcon aria-hidden />
                </IconButton>
              </Tooltip>
              <ThemeToggle />
            </div>
          </header>
          <main className={styles.main}>{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}
