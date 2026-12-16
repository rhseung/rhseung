import { Link } from '@tanstack/react-router';
import { css, cx } from 'styled-system/css';
import type { PostEntry } from '@/shared/db';
import { postBodies, posts } from '@/shared/db';
import { m } from '@/shared/i18n';
import { Markdown } from '@/shared/ui/markdown';
import { SideToc, TocSheet, useActiveHeading } from '@/shared/ui/toc';
import { section } from '../section';
import { postMeta } from './post-meta';

const styles = {
  aside: css({
    display: 'none',
    paddingBlockStart: 'toc.top',
    xl: { display: 'block' },
  }),
  back: css({
    _hover: { textDecorationColor: 'currentColor' },
    color: 'text.neutral',
    textDecorationColor: 'text.neutral/40',
    textDecorationLine: 'underline',
    textDecorationThickness: '0.075em',
    textStyle: 'meta.c1',
    textUnderlineOffset: '0.22em',
  }),
  backRow: css({ marginBlockEnd: 'detail.back', smDown: { marginBlockEnd: 'row' } }),
  card: css({
    _hover: { bg: 'bg.block' },
    borderRadius: 'container',
    boxShadow: 'ring',
    color: 'inherit',
    display: 'flex',
    flexDirection: 'column',
    gap: 'control.gap',
    minWidth: 'zero',
    paddingBlock: 'block.y',
    paddingInline: 'md',
    transitionDuration: 'fast',
    transitionProperty: 'background',
    transitionTimingFunction: 'out',
  }),
  cardLabel: css({ textStyle: 'caption.c1' }),
  cardNext: css({ gridColumn: '2', smDown: { gridColumn: 'auto' }, textAlign: 'end' }),
  cardTitle: css({ color: 'text.neutral.strong', textStyle: 'detail.card' }),
  header: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'post.head',
    marginBlockEnd: 'detail.block',
    smDown: { gap: 'stack', marginBlockEnd: 'detail.back' },
  }),
  layout: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    xl: { columnGap: 'toc.gap', gridTemplateColumns: 'minmax(0, 1fr) token(sizes.toc)' },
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
    boxShadow: 'divider.top',
    display: 'grid',
    gap: 'stack',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    marginBlockStart: 'post.pager',
    paddingBlockStart: 'lg',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)', marginBlockStart: 'detail.block' },
  }),
  sheet: css({ xl: { display: 'none' } }),
  summary: css({ textStyle: 'body.b1' }),
  title: css({
    color: 'text.neutral.strong',
    smDown: { textStyle: 'headline.h2' },
    textStyle: 'headline.h1',
  }),
};

function Pager({ newer, older }: { newer: PostEntry | undefined; older: PostEntry | undefined }) {
  if (!newer && !older) {
    return null;
  }
  return (
    <nav aria-label={m.post_other()} className={styles.nav}>
      {older ? (
        <Link className={styles.card} params={{ slug: older.slug }} to="/posts/$slug">
          <span className={styles.cardLabel}>{m.post_previous()}</span>
          <b className={styles.cardTitle}>{older.title}</b>
        </Link>
      ) : null}
      {newer ? (
        <Link
          className={cx(styles.card, styles.cardNext)}
          params={{ slug: newer.slug }}
          to="/posts/$slug"
        >
          <span className={styles.cardLabel}>{m.post_next()}</span>
          <b className={styles.cardTitle}>{newer.title}</b>
        </Link>
      ) : null}
    </nav>
  );
}

export function PostDetailPage({ post }: { post: PostEntry }) {
  const index = posts.findIndex((item) => item.slug === post.slug);
  const body = postBodies[post.slug];
  const outline = body?.outline ?? [];
  const active = useActiveHeading(outline.map((heading) => heading.id));

  return (
    <div className={styles.layout}>
      <article>
        <nav className={styles.backRow}>
          <Link className={styles.back} to="/posts">
            ← {section.label()}
          </Link>
        </nav>
        <header className={styles.header}>
          <span className={styles.meta}>
            <section.icon aria-hidden />
            {postMeta(post, { withDate: true })}
          </span>
          <h1 className={styles.title}>{post.title}</h1>
          {post.summary ? <p className={styles.summary}>{post.summary}</p> : null}
        </header>
        {outline.length > 0 ? (
          <div className={styles.sheet}>
            <TocSheet active={active} entries={outline} />
          </div>
        ) : null}
        {body ? <Markdown tree={body.tree} /> : null}
        <Pager newer={posts[index - 1]} older={posts[index + 1]} />
      </article>
      {outline.length > 0 ? (
        <aside className={styles.aside}>
          <SideToc active={active} entries={outline} />
        </aside>
      ) : null}
    </div>
  );
}
