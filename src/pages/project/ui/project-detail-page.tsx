import { Link } from '@tanstack/react-router';
import { css, cx } from 'styled-system/css';
import ArrowUpRightIcon from '~icons/keyline-icons/arrow-up-right';
import GithubIcon from '~icons/simple-icons/github';
import type { Links, Project } from '@/shared/db';
import { awards, projectBodies, projects } from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { periodLabel, yearMonthLabel } from '@/shared/lib/period';
import { Button } from '@/shared/ui/button';
import { Markdown } from '@/shared/ui/markdown';
import { section } from '../section';

const categoryLabels = {
  graphics: m.project_category_graphics,
  lab: m.project_category_lab,
  library: m.project_category_library,
  service: m.project_category_service,
} as const;

const linkLabels: Record<keyof Links, () => string> = {
  demo: m.project_link_demo,
  package: m.project_link_package,
  paper: m.project_link_paper,
  repo: m.project_link_repo,
  site: m.project_link_site,
};

const linkOrder = ['repo', 'demo', 'package', 'site', 'paper'] as const satisfies (keyof Links)[];

const styles = {
  award: css({
    alignItems: 'baseline',
    boxShadow: 'divider.bottom',
    display: 'flex',
    gap: 'md',
    justifyContent: 'space-between',
    paddingBlock: 'control.inline',
    smDown: { flexDirection: 'column', gap: 'xs' },
  }),
  awardTitle: css({ color: 'text.neutral.strong', fontWeight: 'semibold' }),
  back: css({
    _hover: { textDecorationColor: 'currentColor' },
    color: 'text.neutral',
    textDecorationColor: 'text.neutral/40',
    textDecorationLine: 'underline',
    textDecorationThickness: '0.075em',
    textStyle: 'meta.c1',
    textUnderlineOffset: '0.22em',
  }),
  backRow: css({ marginBlockEnd: 'detail.back' }),
  body: css({ marginBlockStart: 'detail.block' }),
  card: css({
    _hover: { bg: 'bg.neutral.soft' },
    borderRadius: 'container',
    boxShadow: 'ring',
    color: 'inherit',
    display: 'flex',
    flexDirection: 'column',
    gap: 'control.gap',
    minWidth: 'zero',
    padding: 'detail.card',
  }),
  cardLabel: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  cardNext: css({ smDown: { textAlign: 'start' }, textAlign: 'end' }),
  cardOnly: css({ gridColumn: '2', smDown: { gridColumn: 'auto' } }),
  cardTitle: css({ color: 'text.neutral.strong', textStyle: 'detail.card' }),
  column: css({ alignSelf: 'center', maxWidth: 'detail', width: 'full' }),
  cover: css({
    aspectRatio: '16 / 9',
    bg: 'bg.neutral.soft',
    borderRadius: 'container',
    boxShadow: 'ring',
    overflow: 'hidden',
  }),
  coverFigure: css({ marginBlockStart: 'detail.block', width: 'full' }),
  coverImage: css({ display: 'block', height: 'full', objectFit: 'cover', width: 'full' }),
  dot: css({
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    cornerShape: 'round',
    display: 'inline-block',
    flex: 'none',
    height: 'dot',
    width: 'dot',
  }),
  header: css({ display: 'flex', flexDirection: 'column', gap: 'md' }),
  links: css({
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'sm',
    paddingBlockStart: 'xs',
  }),
  meta: css({
    '& > svg': { color: 'text.scheme', flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'meta.c1',
  }),
  nav: css({
    display: 'grid',
    gap: 'heading',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    marginBlockStart: 'detail.back',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  stack: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  stackAfterLinks: css({ paddingInlineStart: 'control.gap' }),
  subheading: css({ color: 'text.neutral', marginBlockEnd: 'heading', textStyle: 'detail.label' }),
  summary: css({ textStyle: 'detail.summary' }),
  title: css({ color: 'text.neutral.strong', textStyle: 'headline.h1' }),
};

function linkEntries(links: Links) {
  return linkOrder.flatMap((key) => {
    const href = links[key];
    return href ? [{ href, key }] : [];
  });
}

export function ProjectDetailPage({ project }: { project: Project }) {
  const locale = getLocale();
  const { coverAlt, summary, title } = project.text[locale];
  const ongoing = project.status === 'active';
  const index = projects.findIndex((item) => item.slug === project.slug);
  const previous = projects[index + 1];
  const next = projects[index - 1];
  const links = linkEntries(project.links);
  const related = awards.filter((award) => project.awards.includes(award.slug));
  const body = projectBodies[project.slug]?.[locale];

  return (
    <>
      <nav className={cx(styles.column, styles.backRow)}>
        <Link className={styles.back} to="/projects">
          ← {section.label()}
        </Link>
      </nav>
      <header className={cx(styles.column, styles.header)}>
        <span className={styles.meta}>
          <section.icon aria-hidden />
          {categoryLabels[project.category]()},{' '}
          {periodLabel(project.start, project.end, { ongoing, present: m.period_present() })}
          {ongoing ? <span className={styles.dot} /> : null}
        </span>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.summary}>{summary}</p>
        <div className={styles.links}>
          {links.map(({ href, key }) => (
            <Button
              key={key}
              nativeButton={false}
              render={<a href={href} rel="noreferrer" target="_blank" />}
              size="tiny"
              variant="soft"
            >
              {key === 'repo' ? <GithubIcon aria-hidden /> : <ArrowUpRightIcon aria-hidden />}
              {linkLabels[key]()}
            </Button>
          ))}
          <span className={cx(styles.stack, links.length > 0 && styles.stackAfterLinks)}>
            {project.stack.join(', ')}
          </span>
        </div>
      </header>
      {project.cover ? (
        <figure className={styles.coverFigure}>
          <div className={styles.cover}>
            <img
              alt={coverAlt ?? ''}
              className={styles.coverImage}
              src={`/media/${project.cover}`}
            />
          </div>
        </figure>
      ) : null}
      {body ? (
        <article className={cx(styles.column, styles.body)}>
          <Markdown tree={body} />
        </article>
      ) : null}
      {related.length > 0 ? (
        <section className={cx(styles.column, styles.body)}>
          <h2 className={styles.subheading}>{m.project_awards()}</h2>
          {related.map((award) => (
            <div className={styles.award} key={award.slug}>
              <span className={styles.awardTitle}>{award.text[locale].title}</span>
              <span className={styles.stack}>
                {award.text[locale].issuer}, {yearMonthLabel(award.date)}
              </span>
            </div>
          ))}
        </section>
      ) : null}
      {previous || next ? (
        <nav aria-label={m.project_other()} className={cx(styles.column, styles.nav)}>
          {previous ? (
            <Link className={styles.card} params={{ slug: previous.slug }} to="/projects/$slug">
              <span className={styles.cardLabel}>{m.previous()}</span>
              <b className={styles.cardTitle}>{previous.text[locale].title}</b>
            </Link>
          ) : null}
          {next ? (
            <Link
              className={cx(styles.card, styles.cardNext, !previous && styles.cardOnly)}
              params={{ slug: next.slug }}
              to="/projects/$slug"
            >
              <span className={styles.cardLabel}>{m.next()}</span>
              <b className={styles.cardTitle}>{next.text[locale].title}</b>
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
