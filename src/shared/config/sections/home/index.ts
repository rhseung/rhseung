import HomeIcon from '~icons/keyline-icons/home';
import { m } from '@/shared/i18n';
import { defineSection } from '../registry';

export const section = defineSection({
  icon: HomeIcon,
  keywords: ['home', '홈', '처음'],
  label: m.section_home,
  order: 0,
  path: '/',
});
