import { Link } from '@tanstack/react-router';
import { css, cx } from 'styled-system/css';
import PinIcon from '~icons/keyline-icons/pin';
import SearchIcon from '~icons/keyline-icons/search';
import SearchXIcon from '~icons/keyline-icons/search-x';
import type { Project } from '@/shared/db';
import { projectCategories, projects } from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { mediaUrl } from '@/shared/lib/media';
import { periodLabel } from '@/shared/lib/period';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { TextField } from '@/shared/ui/form';
import { SectionHeading } from '@/shared/ui/section-heading';
import { Segmented } from '@/shared/ui/segmented';
import { groupProjects, matchesQuery } from '../model/project-list';
import { section } from '../section';

const all = 'all';

const styles = {
  count: css({ color: 'text.neutral.subtle' }),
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
    borderRadius: '3xl',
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
  segmentCount: css({ color: 'text.neutral.subtle' }),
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
          <img alt="" className={styles.coverImage} loading="lazy" src={mediaUrl(project.cover)} />
        </div>
      ) : null}
    </Link>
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
    { label: m.project_category_all(), value: all },
    ...projectCategories.map(({ label, slug }) => ({ label: label[locale], value: slug })),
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
        <SectionHeading section={section} />
        <span className={styles.count}>{projects.length}</span>
      </header>
      {projects.length > 0 ? (
        <div className={styles.tools}>
          <Segmented
            aria-label={m.project_categories()}
            items={categories.map(({ label, value }) => ({
              label: (
                <>
                  {label} <span className={styles.segmentCount}>{countOf(value)}</span>
                </>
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
            {group.items.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </section>
        ))
      )}
    </div>
  );
}
