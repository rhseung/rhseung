import type { PostEntry } from '@/shared/db';
import { m } from '@/shared/i18n';
import { dayLabel } from '@/shared/lib/period';

export function postMeta(post: PostEntry, { withDate = false } = {}) {
  return [
    ...(withDate && post.publishedAt ? [dayLabel(post.publishedAt)] : []),
    ...post.tags,
    m.post_minutes({ count: post.minutes }),
  ].join(', ');
}
