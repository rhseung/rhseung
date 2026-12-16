import HomeIcon from '~icons/keyline-icons/house';
import { defineSection } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';

export const section = defineSection({
  icon: HomeIcon,
  keywords: ['home', '홈', '처음'],
  label: m.section_home,
  order: 0,
  path: '/',
});
