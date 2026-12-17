import FeatherIcon from '~icons/keyline-icons/feather';
import { defineSection } from '@/shared/config/registries/section';
import { posts } from '@/shared/db';
import { m } from '@/shared/i18n';

export const section = defineSection({
  entries: {
    list: () =>
      posts.map((post) => ({
        slug: post.slug,
        terms: [post.title, post.summary, ...post.tags],
        title: post.title,
      })),
    path: '/posts/$slug',
  },
  hue: 'green',
  icon: FeatherIcon,
  keywords: ['posts', 'blog', '글', '블로그'],
  label: m.section_post,
  order: 4,
  path: '/posts',
});
