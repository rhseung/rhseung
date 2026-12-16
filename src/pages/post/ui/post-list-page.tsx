import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import { posts } from '@/shared/db';
import { m } from '@/shared/i18n';
import { dayLabel } from '@/shared/lib/period';
import { SectionHeading } from '@/shared/ui/section-heading';
import { section } from '../section';

const styles = {
  body: css({ display: 'flex', flexDirection: 'column', gap: 'sm', minWidth: 'zero' }),
  count: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  date: css({
    color: 'text.neutral',
    paddingBlockStart: 'xs',
    smDown: { paddingBlockStart: 'none' },
    textStyle: 'meta.c1',
  }),
  empty: css({ paddingBlock: 'xl', textAlign: 'center', textStyle: 'body.b2' }),
  head: css({ alignItems: 'baseline', display: 'flex', gap: 'heading' }),
  list: css({ boxShadow: 'divider.top' }),
  meta: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'post.list' }),
  row: css({
    '&:hover [data-title]': {
      textDecorationColor: 'border.neutral.strong',
      textDecorationLine: 'underline',
      textUnderlineOffset: '4px',
    },
    boxShadow: 'divider.bottom',
    color: 'inherit',
    columnGap: 'lg',
    display: 'grid',
    gridTemplateColumns: 'token(sizes.post.date) minmax(0, 1fr)',
    paddingBlock: 'post.row',
    smDown: { gap: 'sm', gridTemplateColumns: 'minmax(0, 1fr)', paddingBlock: 'post.rowCompact' },
  }),
  summary: css({ lineHeight: 'comfortable', textStyle: 'body.b2' }),
  title: css({ color: 'text.neutral.strong', textStyle: 'headline.h4' }),
};

export function PostListPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <SectionHeading section={section} />
        <span className={styles.count}>{posts.length}</span>
      </header>
      {posts.length === 0 ? (
        <p className={styles.empty}>{m.post_empty()}</p>
      ) : (
        <div className={styles.list}>
          {posts.map((post) => (
            <Link
              className={styles.row}
              key={post.slug}
              params={{ slug: post.slug }}
              to="/posts/$slug"
            >
              <span className={styles.date}>
                {post.publishedAt ? dayLabel(post.publishedAt) : null}
              </span>
              <span className={styles.body}>
                <span className={styles.title} data-title="">
                  {post.title}
                </span>
                <span className={styles.summary}>{post.summary}</span>
                {post.tags.length > 0 ? (
                  <span className={styles.meta}>{post.tags.join(', ')}</span>
                ) : null}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
