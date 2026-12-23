import AtomIcon from '~icons/keyline-icons/atom';
import BrainIcon from '~icons/keyline-icons/brain';
import ChartBarIcon from '~icons/keyline-icons/chart-bar';
import ChartLineIcon from '~icons/keyline-icons/chart-line';
import FlaskConicalIcon from '~icons/keyline-icons/flask-conical';
import GraduationCapIcon from '~icons/keyline-icons/graduation-cap';
import MicroscopeIcon from '~icons/keyline-icons/microscope';
import TestTubeIcon from '~icons/keyline-icons/test-tube';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const research = defineIconGroup({
  icons: [
    { icon: TestTubeIcon, id: 'keyline-icons:test-tube', label: '시험관', words: '실험' },
    {
      icon: FlaskConicalIcon,
      id: 'keyline-icons:flask-conical',
      label: '플라스크',
      words: '실험 연구',
    },
    { icon: AtomIcon, id: 'keyline-icons:atom', label: '원자', words: '물리 과학' },
    { icon: MicroscopeIcon, id: 'keyline-icons:microscope', label: '현미경', words: '연구' },
    { icon: BrainIcon, id: 'keyline-icons:brain', label: '뇌', words: '인공지능 학습' },
    { icon: ChartLineIcon, id: 'keyline-icons:chart-line', label: '꺾은선 그래프', words: '통계' },
    { icon: ChartBarIcon, id: 'keyline-icons:chart-bar', label: '막대 그래프', words: '통계' },
    {
      icon: GraduationCapIcon,
      id: 'keyline-icons:graduation-cap',
      label: '학사모',
      words: '학교 공부',
    },
  ],
  id: 'research',
  label: m.icon_group_research,
});
