import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import { noteBodies, notes } from '@/shared/db';
import { m } from '@/shared/i18n';
import { dayLabel } from '@/shared/lib/period';
import { Button } from '@/shared/ui/button';
import { SectionHeading } from '@/shared/ui/section-heading';
import { section } from '../section';

const all = '';

const styles = {
  count: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  date: css({ color: 'text.neutral', textAlign: 'end', textStyle: 'meta.c1' }),
  empty: css({ paddingBlock: 'xl', textAlign: 'center', textStyle: 'body.b2' }),
  excerpt: css({
    lineHeight: 'loose',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textStyle: 'body.b3',
    whiteSpace: 'nowrap',
  }),
  head: css({ alignItems: 'baseline', display: 'flex', gap: 'heading' }),
  meta: css({
    color: 'text.neutral',
    textAlign: 'end',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'post.list' }),
  row: css({
    '&:hover [data-title]': {
      textDecorationColor: 'border.neutral.strong',
      textDecorationLine: 'underline',
      textUnderlineOffset: '3px',
    },
    boxShadow: 'divider.bottom',
    color: 'inherit',
    columnGap: 'lg',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    paddingBlock: 'md',
    rowGap: 'control.gap',
    smDown: { columnGap: 'md', rowGap: 'xs' },
  }),
  tags: css({ display: 'flex', flexWrap: 'wrap', gap: 'control.gap' }),
  title: css({ color: 'text.neutral.strong', textStyle: 'detail.card' }),
};

export function NoteListPage({
  onTagChange,
  tag,
}: {
  onTagChange: (tag: string) => void;
  tag: string;
}) {
  const tags = [...new Set(notes.flatMap((note) => note.tags))];
  const visible = tag === all ? notes : notes.filter((note) => note.tags.includes(tag));

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <SectionHeading section={section} />
        <span className={styles.count}>{notes.length}</span>
      </header>
      {tags.length > 0 ? (
        <div aria-label={m.note_tags()} className={styles.tags} role="group">
          {[all, ...tags].map((name) => (
            <Button
              aria-pressed={tag === name}
              key={name || 'all'}
              onClick={() => onTagChange(name)}
              size="tiny"
              variant={tag === name ? 'solid' : 'soft'}
            >
              {name || m.note_all()}
            </Button>
          ))}
        </div>
      ) : null}
      {visible.length === 0 ? (
        <p className={styles.empty}>{m.note_empty()}</p>
      ) : (
        <div>
          {visible.map((note) => (
            <Link
              className={styles.row}
              key={note.slug}
              params={{ slug: note.slug }}
              to="/notes/$slug"
            >
              <span className={styles.title} data-title="">
                {note.title}
              </span>
              <span className={styles.date}>
                {note.publishedAt ? dayLabel(note.publishedAt).slice(5) : null}
              </span>
              <span className={styles.excerpt}>{note.summary}</span>
              <span className={styles.meta}>
                {[...note.tags, `← ${String(noteBodies[note.slug]?.backlinks.length ?? 0)}`].join(
                  ', ',
                )}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
