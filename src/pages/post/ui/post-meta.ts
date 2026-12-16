import CalendarIcon from '~icons/keyline-icons/calendar';
import TagIcon from '~icons/keyline-icons/tag';
import type { PostEntry } from '@/shared/db';
import { dayLabel } from '@/shared/lib/period';
import type { DetailMetaItem } from '@/shared/ui/detail-meta';

export function postMeta(post: PostEntry): DetailMetaItem[] {
  return [
    ...(post.publishedAt
      ? [{ icon: CalendarIcon, id: 'date', label: dayLabel(post.publishedAt) }]
      : []),
    ...(post.tags.length > 0 ? [{ icon: TagIcon, id: 'tags', label: post.tags.join(', ') }] : []),
  ];
}
