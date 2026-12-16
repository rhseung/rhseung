import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { css, cx } from 'styled-system/css';
import PinIcon from '~icons/keyline-icons/pin';
import SearchIcon from '~icons/keyline-icons/search';
import type { Project } from '@/shared/db';
import { projects } from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { periodLabel } from '@/shared/lib/period';
import { SectionHeading } from '@/shared/ui/section-heading';
import { Segmented } from '@/shared/ui/segmented';
import { TextField } from '@/shared/ui/text-field';
import { groupProjects, matchesQuery } from '../model/project-list';
import { section } from '../section';

const categories = [
  { label: m.project_category_all, value: 'all' },
  { label: m.project_category_service, value: 'service' },
  { label: m.project_category_graphics, value: 'graphics' },
  { label: m.project_category_library, value: 'library' },
  { label: m.project_category_lab, value: 'lab' },
] as const;

type Category = (typeof categories)[number]['value'];

const styles = {
  count: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  cover: css({
    aspectRatio: '4 / 3',
    bg: 'bg.neutral.soft',
    borderRadius: 'standard',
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
  empty: css({ paddingBlock: 'xl', textAlign: 'center', textStyle: 'body.b2' }),
  head: css({ alignItems: 'baseline', display: 'flex', gap: 'heading' }),
  list: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
  period: css({
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  row: css({
    '&:hover [data-title]': {
      textDecorationColor: 'border.neutral.strong',
      textDecorationLine: 'underline',
      textUnderlineOffset: '3px',
    },
    bg: 'bg.card',
    borderRadius: 'panel',
    color: 'inherit',
    display: 'grid',
    gap: 'lg',
    gridTemplateColumns: 'minmax(0, 1fr)',
    padding: 'row',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
    stateLayer: 'base',
  }),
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
  search: css({ smDown: { width: 'full' }, width: 'input' }),
  segmentCount: css({ color: 'text.neutral', fontSize: 'c2' }),
  summary: css({ lineHeight: 'comfortable', textStyle: 'body.b2' }),
  title: css({ color: 'text.neutral.strong', textStyle: 'list.title' }),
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
    marginBlockEnd: 'xs',
    paddingInline: 'row',
    textStyle: 'list.year',
  }),
  yearGroup: css({ display: 'flex', flexDirection: 'column', gap: 'stack' }),
};

function ProjectRow({ project }: { project: Project }) {
  const locale = getLocale();
  const title = project.title[locale];
  const summary = project.summary[locale];
  const ongoing = project.progress === 'in-progress';
  return (
    <Link
      className={cx(styles.row, project.cover && styles.rowWithCover)}
      params={{ slug: project.slug }}
      to="/projects/$slug"
    >
      <div className={styles.rowText}>
        <div className={styles.rowTop}>
          <span className={styles.title} data-title="">
            {title}
          </span>
          <span className={styles.period}>
            {ongoing ? <span className={styles.dot} /> : null}
            {periodLabel(project.start, project.end, { ongoing, present: m.period_present() })}
          </span>
        </div>
        <p className={styles.summary}>{summary}</p>
      </div>
      {project.cover ? (
        <div className={cx(styles.coverSlot, styles.cover)}>
          <img
            alt=""
            className={styles.coverImage}
            loading="lazy"
            src={`/media/${project.cover}`}
          />
        </div>
      ) : null}
    </Link>
  );
}

export function ProjectListPage() {
  const locale = getLocale();
  const [category, setCategory] = useState<Category>('all');
  const [query, setQuery] = useState('');
  const searched = projects.filter((project) => matchesQuery(project, query, locale));
  const visible = searched.filter((project) => category === 'all' || project.category === category);
  const countOf = (value: Category) =>
    value === 'all'
      ? searched.length
      : searched.filter((project) => project.category === value).length;

  return (
    <div className={styles.list}>
      <header className={styles.head}>
        <SectionHeading section={section} />
        <span className={styles.count}>{projects.length}</span>
      </header>
      <div className={styles.tools}>
        <Segmented
          aria-label={m.project_categories()}
          items={categories.map(({ label, value }) => ({
            label: (
              <>
                {label()} <span className={styles.segmentCount}>{countOf(value)}</span>
              </>
            ),
            value,
          }))}
          onValueChange={setCategory}
          value={category}
        />
        <div className={styles.search}>
          <TextField
            aria-label={m.project_search()}
            icon={SearchIcon}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={m.project_search_placeholder()}
            type="search"
            value={query}
          />
        </div>
      </div>
      {visible.length === 0 ? (
        <p className={styles.empty}>{m.project_empty()}</p>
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
            {group.items.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </section>
        ))
      )}
    </div>
  );
}
