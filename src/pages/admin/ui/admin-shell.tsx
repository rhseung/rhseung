import { Link, useMatches, useParams } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { css, cx } from 'styled-system/css';
import ArrowUpRightIcon from '~icons/keyline-icons/arrow-up-right';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import SquarePenIcon from '~icons/keyline-icons/square-pen';
import { m } from '@/shared/i18n';
import { IconButton } from '@/shared/ui/button';
import type { DialItem } from '@/shared/ui/section-dial';
import { SectionDial } from '@/shared/ui/section-dial';
import { ThemeToggle } from '@/shared/ui/theme-toggle';
import { Tooltip, TooltipProvider } from '@/shared/ui/tooltip';
import type { AdminKindId } from '../model/kinds';
import { adminKindOrder, adminKinds, isAdminKind } from '../model/kinds';
import { DeployPill } from './deploy/deploy-pill';
import { DeployProvider } from './deploy/deploy-provider';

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
  location: css({ alignItems: 'center', display: 'flex', gap: 'xs', minWidth: 'zero' }),
  main: css({ display: 'flex', flexDirection: 'column' }),
  name: css({ color: 'text.neutral.strong', textStyle: 'nav.name' }),
  nav: css({
    '&:has([data-dial][data-open])': { viewTransitionName: 'none' },
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    marginBlockEnd: 'page.nav',
    position: 'relative',
    smDown: { marginBlockEnd: 'page.nav.compact' },
    viewTransitionName: 'site-nav',
    zIndex: 'nav',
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
  slash: css({ color: 'text.neutral', flex: 'none', height: 'icon.tiny', width: 'icon.tiny' }),
  wide: css({ xl: { maxWidth: 'page.wide' } }),
};

function crumbOf(data: unknown) {
  return typeof data === 'object' &&
    data !== null &&
    'crumb' in data &&
    typeof data.crumb === 'string'
    ? data.crumb
    : undefined;
}

const dialItems: DialItem[] = [
  { icon: SquarePenIcon, id: 'overview', label: m.admin_overview, path: '/admin' },
  ...adminKindOrder.map((kind) => ({ ...adminKinds[kind], id: kind, path: `/admin/${kind}` })),
];

function publicPath(kind: AdminKindId | undefined, slug: string | undefined) {
  switch (kind) {
    case 'notes':
    case 'posts': {
      return slug ? `/${kind}/${slug}` : `/${kind}`;
    }
    case 'projects': {
      return slug ? `/projects#${slug}` : '/projects';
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
      <DeployProvider>
        <div
          className={styles.page}
          data-scheme={kind ? (adminKinds[kind].hue ?? 'neutral') : 'neutral'}
        >
          <div className={cx(styles.column, wide && styles.wide)}>
            <header className={styles.nav}>
              <nav aria-label={m.nav_location()} className={styles.location}>
                <Link className={styles.name} to="/admin">
                  {m.admin_title()}
                </Link>
                <ChevronRightIcon aria-hidden className={styles.slash} />
                <SectionDial active={kind ?? 'overview'} sections={dialItems} />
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
                {kind ? <DeployPill /> : null}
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
      </DeployProvider>
    </TooltipProvider>
  );
}
