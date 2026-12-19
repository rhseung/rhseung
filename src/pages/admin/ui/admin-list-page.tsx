import { Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { css, cx } from 'styled-system/css';
import AwardIcon from '~icons/keyline-icons/award';
import BriefcaseIcon from '~icons/keyline-icons/briefcase';
import PlusIcon from '~icons/keyline-icons/plus';
import SearchIcon from '~icons/keyline-icons/search';
import SearchXIcon from '~icons/keyline-icons/search-x';
import { m } from '@/shared/i18n';
import { mediaUrl } from '@/shared/lib/media';
import { EmptyState } from '@/shared/ui/empty-state';
import { TextField } from '@/shared/ui/form';
import { Menu } from '@/shared/ui/menu';
import { Spinner } from '@/shared/ui/pending';
import { Segmented } from '@/shared/ui/segmented';
import type { AdminKindId } from '../model/kinds';
import { adminKinds } from '../model/kinds';
import type { AdminRow } from '../model/rows';
import { createAdminEntry, createAdminRecord } from '../server/functions';

const styles = {
  count: css({ color: 'text.neutral.subtle', fontVariantNumeric: 'tabular-nums' }),
  cover: css({
    aspectRatio: '4 / 3',
    bg: 'bg.neutral.soft',
    borderRadius: 'md',
    overflow: 'hidden',
    smDown: { display: 'none' },
    width: 'thumb',
  }),
  coverImage: css({ display: 'block', height: 'full', objectFit: 'cover', width: 'full' }),
  date: css({
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  dot: css({
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    cornerShape: 'round',
    display: 'inline-block',
    flex: 'none',
    height: 'dot',
    width: 'dot',
  }),
  draft: css({
    alignItems: 'center',
    bg: 'bg.scheme.soft',
    borderRadius: 'full',
    color: 'text.on.scheme.soft',
    cornerShape: 'round',
    display: 'inline-flex',
    paddingInline: 'sm',
    textStyle: 'meta.c2',
  }),
  head: css({ alignItems: 'center', display: 'flex', gap: 'md', justifyContent: 'space-between' }),
  heading: css({
    alignItems: 'baseline',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'heading',
    textStyle: 'headline.h2',
  }),
  headingIcon: css({
    alignSelf: 'center',
    color: 'text.scheme',
    flex: 'none',
    height: 'icon.heading',
    width: 'icon.heading',
  }),
  list: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
  new: css({
    _disabled: { cursor: 'progress', opacity: 'disabled' },
    '& svg': { height: 'icon', width: 'icon' },
    alignItems: 'center',
    bg: 'bg.scheme.deep',
    borderRadius: 'full',
    color: 'text.on.scheme.deep',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    flex: 'none',
    gap: 'control.gap',
    height: 'control',
    paddingInline: 'control.inline',
    stateLayer: 'solid',
    textStyle: 'control.base',
  }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
  row: css({
    '&:hover [data-title]': {
      textDecorationColor: 'border.neutral.strong',
      textDecorationLine: 'underline',
      textUnderlineOffset: '3px',
    },
    '& [data-empty]': { color: 'text.placeholder' },
    bg: 'bg.card',
    borderRadius: '3xl',
    color: 'inherit',
    display: 'grid',
    gap: 'lg',
    gridTemplateColumns: 'minmax(0, 1fr)',
    padding: 'row',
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
  summary: css({ lineClamp: '2', lineHeight: 'comfortable', textStyle: 'body.b2' }),
  title: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'sm',
    textStyle: 'list.title',
  }),
  tools: css({
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'heading',
    justifyContent: 'space-between',
  }),
  year: css({
    color: 'text.neutral',
    marginBlockEnd: 'xs',
    paddingInline: 'row',
    textStyle: 'list.year',
  }),
  yearGroup: css({ display: 'flex', flexDirection: 'column', gap: 'stack' }),
};

type Status = 'all' | 'draft' | 'published';

function Row({ kind, row }: { kind: AdminKindId; row: AdminRow }) {
  const className = cx(styles.row, row.cover && styles.rowWithCover);
  const content = (
    <>
      <div className={styles.rowText}>
        <div className={styles.rowTop}>
          <span className={styles.title}>
            <span data-empty={row.title ? undefined : ''} data-title="">
              {row.title || m.editor_title_empty()}
            </span>
            {row.draft ? <span className={styles.draft}>{m.admin_draft()}</span> : null}
          </span>
          {row.date ? (
            <span className={styles.date}>
              {row.ongoing ? <span aria-hidden className={styles.dot} /> : null}
              {row.date}
            </span>
          ) : null}
        </div>
        {row.summary ? <p className={styles.summary}>{row.summary}</p> : null}
      </div>
      {row.cover ? (
        <div className={styles.cover}>
          <img alt="" className={styles.coverImage} loading="lazy" src={mediaUrl(row.cover)} />
        </div>
      ) : null}
    </>
  );
  return (
    <Link
      className={className}
      params={{ kind, slug: row.slug }}
      search={row.award ? { type: 'award' } : {}}
      to="/admin/$kind/$slug"
    >
      {content}
    </Link>
  );
}

function NewButton({ kind }: { kind: AdminKindId }) {
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const run = (create: () => Promise<{ search?: { type: string }; slug: string }>) => {
    setCreating(true);
    void create()
      .then(({ search = {}, slug }) =>
        navigate({ params: { kind, slug }, search, to: '/admin/$kind/$slug' }),
      )
      .finally(() => setCreating(false));
  };
  const face = (
    <>
      {creating ? <Spinner /> : <PlusIcon aria-hidden />}
      {m.admin_new()}
    </>
  );
  if (kind === 'career') {
    return (
      <Menu.Root>
        <Menu.Trigger className={styles.new} disabled={creating}>
          {face}
        </Menu.Trigger>
        <Menu.Popup align="end">
          <Menu.Item onClick={() => run(() => createAdminRecord({ data: { table: 'positions' } }))}>
            <BriefcaseIcon aria-hidden />
            {m.admin_new_position()}
          </Menu.Item>
          <Menu.Item
            onClick={() =>
              run(async () => ({
                ...(await createAdminRecord({ data: { table: 'awards' } })),
                search: { type: 'award' },
              }))
            }
          >
            <AwardIcon aria-hidden />
            {m.admin_new_award()}
          </Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    );
  }
  return (
    <button
      className={styles.new}
      disabled={creating}
      onClick={() =>
        run(() =>
          kind === 'research'
            ? createAdminRecord({ data: { table: 'research' } })
            : createAdminEntry({ data: { kind } }),
        )
      }
      type="button"
    >
      {face}
    </button>
  );
}

function groupByYear(rows: AdminRow[]) {
  const groups: { rows: AdminRow[]; year: number | undefined }[] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    if (last && last.year === row.year) {
      last.rows.push(row);
    } else {
      groups.push({ rows: [row], year: row.year });
    }
  }
  return groups;
}

export function AdminListPage({ kind, rows }: { kind: AdminKindId; rows: AdminRow[] }) {
  const { icon: Icon, label } = adminKinds[kind];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status>('all');
  const drafts = rows.filter((row) => row.draft).length;
  const words = query.trim().toLowerCase();
  const shown = rows
    .toSorted((a, b) => (b.year ?? 0) - (a.year ?? 0))
    .filter(
      (row) =>
        (status === 'all' || (status === 'draft') === row.draft) &&
        `${row.title} ${row.summary} ${row.meta} ${row.slug}`.toLowerCase().includes(words),
    );
  const segment = (text: string, count: number) => (
    <>
      {text} <span className={styles.segmentCount}>{count}</span>
    </>
  );
  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.heading}>
          <Icon aria-hidden className={styles.headingIcon} />
          {label()}
          <span className={styles.count}>{rows.length}</span>
        </h1>
        <NewButton kind={kind} />
      </div>
      <div className={styles.tools}>
        <Segmented<Status>
          aria-label={m.admin_status()}
          items={[
            { label: segment(m.admin_all(), rows.length), value: 'all' },
            { label: segment(m.admin_published(), rows.length - drafts), value: 'published' },
            { label: segment(m.admin_draft(), drafts), value: 'draft' },
          ]}
          onValueChange={setStatus}
          value={status}
        />
        <div className={styles.search}>
          <TextField
            aria-label={m.admin_find({ label: label() })}
            icon={SearchIcon}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={m.admin_find_placeholder()}
            shape="round"
            size="tiny"
            type="search"
            value={query}
          />
        </div>
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={rows.length === 0 ? Icon : SearchXIcon}>
          {rows.length === 0 ? m.admin_empty() : m.admin_no_match()}
        </EmptyState>
      ) : (
        <div className={styles.list}>
          {groupByYear(shown).map((group) => (
            <section className={styles.yearGroup} key={group.year ?? 'none'}>
              {group.year ? <h2 className={styles.year}>{group.year}</h2> : null}
              {group.rows.map((row) => (
                <Row key={`${row.award ? 'award' : ''}/${row.slug}`} kind={kind} row={row} />
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
