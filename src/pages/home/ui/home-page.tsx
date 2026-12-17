import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import FileTextIcon from '~icons/keyline-icons/file-text';
import MailIcon from '~icons/keyline-icons/mail';
import GithubIcon from '~icons/tabler/brand-github';
import type { SectionDefinition } from '@/shared/config/registries/section';
import { awards, contributions, posts, projects } from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { Tooltip } from '@/shared/ui/tooltip';
import { contributionGrid } from '../model/contribution-grid';
import type { RecentKind } from '../model/recent';
import { recentEntries } from '../model/recent';
import { ContributionGraph } from './contribution-graph';
import { RecentMosaic } from './recent-mosaic';

const styles = {
  avatar: css({
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    cornerShape: 'round',
    height: 'home.avatar',
    objectFit: 'cover',
    smDown: { height: 'home.avatarCompact', width: 'home.avatarCompact' },
    width: 'home.avatar',
  }),
  bar: css({ alignItems: 'baseline', display: 'flex', justifyContent: 'space-between' }),
  barLink: css({
    _hover: { textDecorationColor: 'currentColor' },
    color: 'text.neutral',
    smDown: { display: 'none' },
    textDecorationColor: 'text.neutral/40',
    textDecorationLine: 'underline',
    textDecorationThickness: '0.075em',
    textStyle: 'meta.c1',
    textUnderlineOffset: '0.22em',
  }),
  footer: css({
    display: 'flex',
    justifyContent: 'center',
    paddingBlockEnd: 'lg',
    paddingBlockStart: 'sm',
  }),
  header: css({
    alignItems: 'center',
    columnGap: 'home.header',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    smDown: { columnGap: 'block.y' },
  }),
  heading: css({
    color: 'text.neutral.strong',
    smDown: { color: 'text.neutral', textStyle: 'caption.c1' },
    textStyle: 'headline.h6',
  }),
  identity: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'stack',
    minWidth: 'zero',
    smDown: { gap: 'inner' },
  }),
  intro: css({ smDown: { lineHeight: 'loose' }, textStyle: 'body.b2' }),
  link: css({
    _hover: { color: 'text.neutral.strong' },
    '& > svg': { height: 'home.link', width: 'home.link' },
    color: 'text.neutral',
    display: 'grid',
    placeItems: 'center',
    transitionDuration: 'fast',
    transitionProperty: 'color',
    transitionTimingFunction: 'out',
  }),
  links: css({ alignItems: 'center', display: 'flex', gap: 'block.y' }),
  name: css({
    color: 'text.neutral.strong',
    smDown: { letterSpacing: 'h2' },
    textStyle: 'headline.h3',
  }),
  onlyDesktop: css({ color: 'text.neutral', smDown: { display: 'none' }, textStyle: 'meta.c1' }),
  onlyPhone: css({
    color: 'text.neutral',
    display: 'none',
    smDown: { display: 'inline' },
    textStyle: 'meta.c1',
  }),
  page: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'home.section',
    smDown: { gap: 'home.sectionCompact' },
  }),
  section: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'detail.card',
    smDown: { gap: 'block.y' },
  }),
  signature: css({
    bg: 'text.neutral',
    height: 'home.signature',
    marginInline: 'auto',
    maskImage: 'url(/signature.png)',
    maskPosition: 'center',
    maskRepeat: 'no-repeat',
    maskSize: 'contain',
    width: 'home.signature',
  }),
};

export function HomePage({ sections }: { sections: Record<RecentKind, SectionDefinition> }) {
  const locale = getLocale();
  const entries = recentEntries({ awards, posts, projects }, locale);
  const grid = contributionGrid(contributions);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <img
          alt={m.site_name()}
          className={styles.avatar}
          height={64}
          src="/profile.png"
          width={64}
        />
        <div className={styles.identity}>
          <h1 className={styles.name}>{m.site_name()}</h1>
          <nav aria-label={m.home_contact()} className={styles.links}>
            <Tooltip label="GitHub">
              <a
                aria-label="GitHub"
                className={styles.link}
                href="https://github.com/rhseung"
                rel="noreferrer"
                target="_blank"
              >
                <GithubIcon aria-hidden />
              </a>
            </Tooltip>
            <Tooltip label={m.home_email()}>
              <a aria-label={m.home_email()} className={styles.link} href="mailto:ryu@rhseung.me">
                <MailIcon aria-hidden />
              </a>
            </Tooltip>
            <Tooltip label={m.resume()}>
              <Link aria-label={m.resume()} className={styles.link} to="/career/resume">
                <FileTextIcon aria-hidden />
              </Link>
            </Tooltip>
          </nav>
        </div>
      </header>

      <section className={styles.section}>
        <h2 className={styles.heading}>{m.home_intro()}</h2>
        <p className={styles.intro}>{m.home_intro_1()}</p>
        <p className={styles.intro}>{m.home_intro_2()}</p>
        <p className={styles.intro}>{m.home_intro_3()}</p>
      </section>

      {entries.length > 0 ? (
        <section className={styles.section}>
          <div className={styles.bar}>
            <h2 className={styles.heading}>{m.home_recent()}</h2>
            <Link className={styles.barLink} to="/posts">
              {m.home_recent_all()}
            </Link>
          </div>
          <RecentMosaic entries={entries} sections={sections} />
        </section>
      ) : null}

      <section className={styles.section}>
        <div className={styles.bar}>
          <h2 className={styles.heading}>{m.home_contributions()}</h2>
          <span className={styles.onlyDesktop}>
            {m.home_contributions_year({ count: grid.total.toLocaleString(locale) })}
          </span>
          <span className={styles.onlyPhone}>
            {m.home_contributions_half({ count: grid.phoneTotal.toLocaleString(locale) })}
          </span>
        </div>
        <ContributionGraph grid={grid} />
      </section>

      <footer className={styles.footer}>
        <span aria-label={m.home_signature()} className={styles.signature} role="img" />
      </footer>
    </div>
  );
}
