import { Link } from '@tanstack/react-router';
import { css, cx } from 'styled-system/css';
import type { PostEntry } from '@/shared/db';
import { postBodies, posts } from '@/shared/db';
import { m } from '@/shared/i18n';
import { DetailLayout } from '@/shared/ui/detail-layout';
import { DetailMeta } from '@/shared/ui/detail-meta';
import { Markdown } from '@/shared/ui/markdown';
import { SideToc, TocSheet, useActiveHeading } from '@/shared/ui/toc';
import { postMeta } from './post-meta';

const styles = {
  card: css({
    _hover: { bg: 'bg.block' },
    borderRadius: 'lg',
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
    smDown: { textStyle: 'headline.compact' },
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
    <DetailLayout
      foot={<Pager newer={posts[index - 1]} older={posts[index + 1]} />}
      head={
        <header className={styles.header}>
          <h1 className={styles.title}>{post.title}</h1>
          {post.summary ? <p className={styles.summary}>{post.summary}</p> : null}
          <DetailMeta items={postMeta(post)} />
        </header>
      }
      side={outline.length > 0 ? <SideToc active={active} entries={outline} /> : undefined}
    >
      {outline.length > 0 ? (
        <div className={styles.sheet}>
          <TocSheet active={active} entries={outline} />
        </div>
      ) : null}
      {body ? <Markdown tree={body.tree} /> : null}
    </DetailLayout>
  );
}
