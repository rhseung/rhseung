import BriefcaseIcon from '~icons/keyline-icons/briefcase';
import { defineSection } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';

export const section = defineSection({
  hue: 'orange',
  icon: BriefcaseIcon,
  keywords: ['career', 'resume', '이력', '경력'],
  label: m.section_career,
  order: 3,
  path: '/career',
});
