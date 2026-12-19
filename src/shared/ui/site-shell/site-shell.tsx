import { Link, useLocation, useMatches, useRouter } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { css, cx } from 'styled-system/css';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import { changeLocale, getLocale, m } from '@/shared/i18n';
import { buttonStyle } from '@/shared/ui/button';
import type { SearchGroup } from '@/shared/ui/search-dialog';
import { SearchDialog } from '@/shared/ui/search-dialog';
import { SectionDial } from '@/shared/ui/section-dial';
import { ThemeToggle } from '@/shared/ui/theme-toggle';
import { Tooltip, TooltipProvider } from '@/shared/ui/tooltip';
import type { NavSection } from './nav-section';
import { activeSection } from './nav-section';

const styles = {
  actions: css({ display: 'inline-flex', marginInlineEnd: '-sm' }),
  body: css({ display: 'flex', flexDirection: 'column' }),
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
  end: css({ flex: 'none', height: 'page.end', marginBlockStart: 'auto' }),
  location: css({ alignItems: 'center', display: 'flex', gap: 'xs', minWidth: 'zero' }),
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
    '@media print': { padding: 'none' },
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'screen',
    paddingBlockStart: 'page.top',
    paddingInline: 'page.side',
  }),
  slash: css({ color: 'text.neutral', flex: 'none', height: 'icon.tiny', width: 'icon.tiny' }),
  wide: css({ xl: { maxWidth: 'page.wide' } }),
};

function LocaleSwitch() {
  const router = useRouter();
  const other = getLocale() === 'ko' ? 'en' : 'ko';
  return (
    <Tooltip label={m.locale_switch()}>
      <button
        aria-label={m.locale_switch()}
        className={buttonStyle({ shape: 'icon' })}
        lang={other}
        onClick={() => {
          changeLocale(other);
          void router.invalidate();
        }}
        type="button"
      >
        {m.locale_switch_short()}
      </button>
    </Tooltip>
  );
}

function crumbOf(data: unknown) {
  return typeof data === 'object' &&
    data !== null &&
    'crumb' in data &&
    typeof data.crumb === 'string'
    ? data.crumb
    : undefined;
}

export function SiteShell({
  children,
  searchGroups,
  sections,
}: {
  children: ReactNode;
  searchGroups: SearchGroup[];
  sections: NavSection[];
}) {
  const { pathname } = useLocation();
  const active = activeSection(sections, pathname);
  const wide = useMatches({ select: (matches) => matches.some((match) => match.staticData.wide) });
  const crumb = useMatches({
    select: (matches) => matches.map((match) => crumbOf(match.loaderData)).findLast(Boolean),
  });

  useEffect(() => {
    const timer = setTimeout(() => document.documentElement.setAttribute('data-loaded', ''), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <TooltipProvider>
      <div className={styles.page} data-scheme={active?.hue ?? 'neutral'}>
        <div className={cx(styles.column, wide && styles.wide)}>
          <header className={styles.nav} data-print-hide="">
            <nav aria-label={m.nav_location()} className={styles.location}>
              <Link className={styles.name} to="/">
                {m.site_name()}
              </Link>
              {active ? (
                <>
                  <ChevronRightIcon aria-hidden className={styles.slash} />
                  <SectionDial active={active.id} sections={sections} />
                </>
              ) : null}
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
              <SearchDialog groups={searchGroups} />
              <ThemeToggle />
              <LocaleSwitch />
            </div>
          </header>
          <main className={styles.body} data-page-body="">
            {children}
          </main>
        </div>
        <div className={styles.end} data-print-hide="" />
      </div>
    </TooltipProvider>
  );
}
