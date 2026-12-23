import { Link } from '@tanstack/react-router';
import { useLayoutEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import AwardIcon from '~icons/keyline-icons/award';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import PinIcon from '~icons/keyline-icons/pin';
import SearchIcon from '~icons/keyline-icons/search';
import SearchXIcon from '~icons/keyline-icons/search-x';
import { sections } from '@/registries.gen';
import type { ContentLink, Project, SvgIcon } from '@/shared/db';
import {
  awards,
  linkKinds,
  projectCategories,
  projects,
  relatedSlugs,
  relations,
} from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { periodLabel } from '@/shared/lib/period';
import type { Hue } from '@/shared/styles/palette';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { TextField } from '@/shared/ui/form';
import { SectionHeading } from '@/shared/ui/section-heading';
import { Segmented } from '@/shared/ui/segmented';
import { groupProjects, matchesQuery } from '../model/project-list';
import { section } from '../section';

const all = 'all';

const styles = {
  award: css({
    _hover: {
      textDecorationColor: 'border.neutral.strong',
      textDecorationLine: 'underline',
      textUnderlineOffset: '3px',
    },
    '& > svg': {
      color: 'text.scheme',
      flex: 'none',
      height: 'icon.tiny',
      marginBlockStart: '[calc((1lh - token(sizes.icon.tiny)) / 2)]',
      width: 'icon.tiny',
    },
    alignItems: 'flex-start',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'body.b3',
    width: 'fit',
  }),
  awards: css({ display: 'flex', flexDirection: 'column', gap: 'xs' }),
  category: css({
    '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    '& > svg[data-scheme]': { color: 'text.scheme' },
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  cover: css({
    aspectRatio: '4 / 3',
    bg: 'bg.neutral.soft',
    borderRadius: 'md',
    overflow: 'hidden',
    width: 'thumb',
  }),
  coverImage: css({ display: 'block', height: 'full', objectFit: 'cover', width: 'full' }),
  coverSlot: css({ smDown: { display: 'none' } }),
  dot: css({
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    cornerShape: 'round',
    display: 'inline-block',
    flex: 'none',
    height: 'dot',
    width: 'dot',
  }),
  head: css({ alignItems: 'baseline', display: 'flex', gap: 'heading' }),
  links: css({
    '& svg[data-scheme]': { color: 'text.scheme' },
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'sm',
    marginBlockStart: 'xs',
  }),
  list: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
  meta: css({ alignItems: 'center', display: 'inline-flex', gap: 'mosaic.pad' }),
  more: css({
    '&[data-long]': { _hover: { color: 'text.neutral.strong' }, cursor: 'pointer' },
    alignItems: 'flex-start',
    display: 'flex',
    gap: 'sm',
    transitionDuration: 'fast',
    transitionProperty: 'color',
    transitionTimingFunction: 'out',
  }),
  period: css({
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  row: css({
    boxShadow: 'divider.bottom',
    color: 'inherit',
    display: 'grid',
    gap: 'lg',
    gridTemplateColumns: 'minmax(0, 1fr)',
    paddingBlock: 'post.row',
    scrollMarginBlockStart: 'lg',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)', paddingBlock: 'post.rowCompact' },
  }),
  rows: css({ boxShadow: 'divider.top' }),
  rowText: css({ display: 'flex', flexDirection: 'column', gap: 'sm', minWidth: 'zero' }),
  rowTop: css({
    alignItems: 'baseline',
    display: 'flex',
    gap: 'md',
    justifyContent: 'space-between',
    smDown: { flexDirection: 'column', gap: 'xs' },
  }),
  rowWithCover: css({
    gridTemplateColumns: 'minmax(0, 1fr) token(sizes.thumb)',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  search: css({
    flex: '1',
    maxWidth: 'input',
    minWidth: '[180px]',
    smDown: { flex: 'none', maxWidth: 'none', width: 'full' },
  }),
  segment: css({
    '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    '& > svg[data-scheme]': { color: 'text.scheme' },
    display: 'contents',
  }),
  segmentCount: css({ color: 'text.neutral.subtle' }),
  summary: css({
    '[data-long] > &': {
      '&[data-folded]': {
        maskImage: '[linear-gradient(to bottom, #000 calc(100% - 1lh), transparent)]',
      },
    },
    '&[data-folded]': { lineClamp: '2' },
    lineHeight: 'comfortable',
    overflow: 'hidden',
    textStyle: 'body.b2',
    whiteSpace: 'pre-line',
  }),
  title: css({ color: 'text.neutral.strong', textStyle: 'list.title' }),
  toggle: css({
    '&[aria-expanded=true] > svg': { transform: 'rotate(180deg)' },
    '& > svg': {
      _motionReduce: { transitionDuration: 'instant' },
      height: 'icon.tiny',
      transitionDuration: 'fast',
      transitionProperty: 'transform',
      transitionTimingFunction: 'out',
      width: 'icon.tiny',
    },
    alignItems: 'center',
    borderRadius: 'xs',
    color: 'inherit',
    cursor: 'pointer',
    display: 'flex',
    flex: 'none',
    height: '[1lh]',
    lineHeight: 'comfortable',
    textStyle: 'body.b2',
  }),
  tools: css({
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'heading',
    justifyContent: 'space-between',
  }),
  year: css({
    '& > svg': { height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    display: 'flex',
    gap: 'control.gap',
    textStyle: 'list.year',
  }),
  yearGroup: css({ display: 'flex', flexDirection: 'column', gap: 'stack' }),
};

function linkEntries(links: ContentLink[]) {
  return links.flatMap(({ kind, url }) => {
    const found = linkKinds.find(({ slug }) => slug === kind);
    return found ? [{ href: url, kind: found }] : [];
  });
}

function IconSvg({ hue, icon }: { hue: Hue | null; icon: SvgIcon }) {
  return (
    <svg
      aria-hidden
      dangerouslySetInnerHTML={{ __html: icon.body }}
      data-scheme={hue ?? undefined}
      viewBox={icon.viewBox}
    />
  );
}

function Description({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || open) {
      return;
    }
    const check = () => setLong(element.scrollHeight > element.clientHeight + 1);
    check();
    void document.fonts.ready.then(check);
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, text]);
  return (
    <div
      className={styles.more}
      data-long={long ? '' : undefined}
      onClick={long ? () => setOpen((current) => !current) : undefined}
    >
      <p className={styles.summary} data-folded={open ? undefined : ''} ref={ref}>
        {text}
      </p>
      {long ? (
        <button
          aria-expanded={open}
          aria-label={open ? m.project_fold() : m.project_unfold()}
          className={styles.toggle}
          type="button"
        >
          <ChevronDownIcon aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

function ProjectRow({ project, withCategory }: { project: Project; withCategory: boolean }) {
  const locale = getLocale();
  const title = project.title[locale];
  const summary = project.summary[locale];
  const ongoing = project.progress === 'in-progress';
  const links = linkEntries(project.links);
  const category = withCategory
    ? projectCategories.find(({ slug }) => slug === project.category)
    : undefined;
  const awardSlugs = relatedSlugs(relations, { slug: project.slug, table: 'projects' }, 'awards');
  const won = awards.filter((award) => awardSlugs.includes(award.slug));
  return (
    <article className={cx(styles.row, project.cover && styles.rowWithCover)} id={project.slug}>
      <div className={styles.rowText}>
        <div className={styles.rowTop}>
          <h3 className={styles.title}>{title}</h3>
          <span className={styles.meta}>
            {category ? (
              <span className={styles.category}>
                <IconSvg hue={category.hue} icon={category.icon} />
                {category.label[locale]}
              </span>
            ) : null}
            <span className={styles.period}>
              {ongoing ? <span className={styles.dot} /> : null}
              {periodLabel(project.start, project.end, { ongoing, present: m.period_present() })}
            </span>
          </span>
        </div>
        {summary ? <Description text={summary} /> : null}
        {won.length > 0 ? (
          <div className={styles.awards}>
            {won.map((award) => (
              <Link
                className={styles.award}
                data-scheme={sections.career.hue}
                hash={`award-${award.slug}`}
                key={award.slug}
                to="/career"
              >
                <AwardIcon aria-hidden />
                {award.text[locale].title}
              </Link>
            ))}
          </div>
        ) : null}
        {links.length > 0 ? (
          <div className={styles.links}>
            {links.map(({ href, kind }) => (
              <Button
                key={href}
                nativeButton={false}
                render={<a href={href} rel="noreferrer" target="_blank" />}
                size="tiny"
                variant="soft"
              >
                <IconSvg hue={kind.hue} icon={kind.icon} />
                {kind.label[locale]}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      {project.cover ? (
        <div className={cx(styles.coverSlot, styles.cover)}>
          <img alt="" className={styles.coverImage} loading="lazy" src={project.cover} />
        </div>
      ) : null}
    </article>
  );
}

export function ProjectListPage({
  category,
  onCategoryChange,
  onClear,
  onQueryChange,
  query,
}: {
  category: string;
  onCategoryChange: (category: string) => void;
  onClear: () => void;
  onQueryChange: (query: string) => void;
  query: string;
}) {
  const locale = getLocale();
  const categories = [
    { icon: null, label: m.project_category_all(), value: all },
    ...projectCategories.map(({ hue, icon, label, slug }) => ({
      icon: <IconSvg hue={hue} icon={icon} />,
      label: label[locale],
      value: slug,
    })),
  ];
  const searched = projects.filter((project) => matchesQuery(project, query, locale));
  const visible = searched.filter((project) => !category || project.category === category);
  const countOf = (value: string) =>
    value === all
      ? searched.length
      : searched.filter((project) => project.category === value).length;

  return (
    <div className={styles.list}>
      <header className={styles.head}>
        <SectionHeading count={projects.length} section={section} />
      </header>
      {projects.length > 0 ? (
        <div className={styles.tools}>
          <Segmented
            aria-label={m.project_categories()}
            bleed
            items={categories.map(({ icon, label, value }) => ({
              label: (
                <span className={styles.segment}>
                  {icon}
                  {label} <span className={styles.segmentCount}>{countOf(value)}</span>
                </span>
              ),
              value,
            }))}
            onValueChange={(value) => onCategoryChange(value === all ? '' : value)}
            value={category || all}
          />
          <div className={styles.search}>
            <TextField
              aria-label={m.project_search()}
              icon={SearchIcon}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={m.project_search_placeholder()}
              shape="round"
              size="tiny"
              type="search"
              value={query}
            />
          </div>
        </div>
      ) : null}
      {projects.length === 0 ? (
        <EmptyState icon={section.icon}>{m.project_none()}</EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState
          action={
            <Button onClick={onClear} size="tiny" variant="soft">
              {m.project_clear()}
            </Button>
          }
          icon={SearchXIcon}
        >
          {m.project_empty()}
        </EmptyState>
      ) : (
        groupProjects(visible).map((group) => (
          <section
            className={styles.yearGroup}
            key={group.kind === 'pinned' ? 'pinned' : group.year}
          >
            <h2 className={styles.year}>
              {group.kind === 'pinned' ? (
                <>
                  <PinIcon aria-hidden />
                  {m.project_pinned()}
                </>
              ) : (
                group.year
              )}
            </h2>
            <div className={styles.rows}>
              {group.items.map((project) => (
                <ProjectRow key={project.slug} project={project} withCategory={!category} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
