import FeatherIcon from '~icons/keyline-icons/feather';
import { defineSection } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';

export const section = defineSection({
  hue: 'green',
  icon: FeatherIcon,
  keywords: ['posts', 'blog', '글', '블로그'],
  label: m.section_post,
  order: 4,
  path: '/posts',
});
