import FlaskIcon from '~icons/keyline-icons/flask-conical';
import { defineSection } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';

export const section = defineSection({
  hue: 'violet',
  icon: FlaskIcon,
  keywords: ['research', 'papers', '연구', '논문'],
  label: m.section_research,
  order: 3,
  path: '/research',
});
