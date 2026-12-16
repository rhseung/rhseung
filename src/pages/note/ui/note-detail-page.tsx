import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import type { NoteEntry } from '@/shared/db';
import { noteBodies } from '@/shared/db';
import { m } from '@/shared/i18n';
import { dayLabel } from '@/shared/lib/period';
import { Markdown } from '@/shared/ui/markdown';
import { SideToc, TocSheet, useActiveHeading } from '@/shared/ui/toc';
import { section } from '../section';

const styles = {
  aside: css({ display: 'none', paddingBlockStart: 'toc.top', xl: { display: 'block' } }),
  back: css({
    _hover: { textDecorationColor: 'currentColor' },
    color: 'text.neutral',
    textDecorationColor: 'text.neutral/40',
    textDecorationLine: 'underline',
    textDecorationThickness: '0.075em',
    textStyle: 'meta.c1',
    textUnderlineOffset: '0.22em',
  }),
  backRow: css({ marginBlockEnd: 'detail.back', smDown: { marginBlockEnd: 'lg' } }),
  card: css({
    bg: 'bg.surface',
    borderRadius: 'container',
    boxShadow: 'ring',
    color: 'inherit',
    display: 'flex',
    flexDirection: 'column',
    gap: 'control.gap',
    minWidth: 'zero',
    padding: 'md',
    stateLayer: 'base',
  }),
  cardContext: css({ color: 'text.neutral', textStyle: 'mosaic.context' }),
  cards: css({
    display: 'grid',
    gap: 'inner',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  cardTitle: css({ color: 'text.neutral.strong', fontWeight: 'semibold', textStyle: 'body.b2' }),
  count: css({ color: 'text.neutral', marginInlineStart: 'control.gap', textStyle: 'meta.c1' }),
  header: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'post.head',
    marginBlockEnd: 'prose.section',
  }),
  highlight: css({ color: 'text.neutral.strong' }),
  layout: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    xl: { columnGap: 'toc.gap', gridTemplateColumns: 'minmax(0, 1fr) token(sizes.toc)' },
  }),
  linked: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'stack',
    marginBlockStart: 'detail.block',
  }),
  linkedTitle: css({ color: 'text.neutral.strong', textStyle: 'headline.h6' }),
  meta: css({
    '& > svg': { color: 'text.scheme', flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'meta.c1',
  }),
  none: css({ textStyle: 'body.b3' }),
  sheet: css({ xl: { display: 'none' } }),
  summary: css({ fontSize: 'b1', textStyle: 'body.b2' }),
  title: css({
    color: 'text.neutral.strong',
    smDown: { textStyle: 'headline.h2' },
    textStyle: 'headline.h1',
  }),
};

function Context({ text }: { text: string }) {
  return text.split(/(\[\[[^\]]+\]\])/).map((part, index) =>
    part.startsWith('[[') ? (
      <span className={styles.highlight} key={`${String(index)}-${part}`}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function NoteDetailPage({ note }: { note: NoteEntry }) {
  const body = noteBodies[note.slug];
  const backlinks = body?.backlinks ?? [];
  const headings = body?.outline ?? [];
  const outline = [
    ...headings,
    ...(backlinks.length > 0
      ? [
          {
            depth: 2 as const,
            id: 'backlinks',
            text: m.note_backlinks_toc({ count: backlinks.length }),
          },
        ]
      : []),
  ];
  const active = useActiveHeading(outline.map((heading) => heading.id));
  const meta = [
    ...(note.publishedAt ? [dayLabel(note.publishedAt)] : []),
    ...note.tags,
    m.post_minutes({ count: note.minutes }),
  ].join(', ');

  return (
    <div className={styles.layout}>
      <article>
        <nav className={styles.backRow}>
          <Link className={styles.back} to="/notes">
            ← {section.label()}
          </Link>
        </nav>
        <header className={styles.header}>
          <span className={styles.meta}>
            <section.icon aria-hidden />
            {meta}
          </span>
          <h1 className={styles.title}>{note.title}</h1>
          {note.summary ? <p className={styles.summary}>{note.summary}</p> : null}
        </header>
        {outline.length > 0 ? (
          <div className={styles.sheet}>
            <TocSheet active={active} entries={outline} />
          </div>
        ) : null}
        {body ? <Markdown tree={body.tree} /> : null}
        <section className={styles.linked} id="backlinks">
          <h2 className={styles.linkedTitle}>
            {m.note_backlinks()}
            <span className={styles.count}>{backlinks.length}</span>
          </h2>
          {backlinks.length > 0 ? (
            <div className={styles.cards}>
              {backlinks.map((link) => (
                <Link
                  className={styles.card}
                  key={link.slug}
                  params={{ slug: link.slug }}
                  to="/notes/$slug"
                >
                  <span className={styles.cardTitle}>{link.title}</span>
                  <span className={styles.cardContext}>
                    <Context text={link.context} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className={styles.none}>{m.note_backlinks_none()}</p>
          )}
        </section>
      </article>
      {headings.length > 0 ? (
        <aside className={styles.aside}>
          <SideToc active={active} entries={headings} />
        </aside>
      ) : null}
    </div>
  );
}
