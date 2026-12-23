import BoxIcon from '~icons/keyline-icons/box';
import CalculatorIcon from '~icons/keyline-icons/calculator';
import HammerIcon from '~icons/keyline-icons/hammer';
import KeyIcon from '~icons/keyline-icons/key';
import LayersIcon from '~icons/keyline-icons/layers';
import PackageIcon from '~icons/keyline-icons/package';
import PuzzleIcon from '~icons/keyline-icons/puzzle';
import WrenchIcon from '~icons/keyline-icons/wrench';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const tool = defineIconGroup({
  icons: [
    { icon: PackageIcon, id: 'keyline-icons:package', label: '상자', words: '패키지 라이브러리' },
    { icon: BoxIcon, id: 'keyline-icons:box', label: '정육면체', words: '3D 입체 그래픽스' },
    { icon: LayersIcon, id: 'keyline-icons:layers', label: '층', words: '레이어' },
    { icon: PuzzleIcon, id: 'keyline-icons:puzzle', label: '퍼즐', words: '플러그인 확장' },
    { icon: WrenchIcon, id: 'keyline-icons:wrench', label: '렌치', words: '도구 수리' },
    { icon: HammerIcon, id: 'keyline-icons:hammer', label: '망치', words: '도구 만들기' },
    { icon: KeyIcon, id: 'keyline-icons:key', label: '열쇠', words: '인증 보안' },
    { icon: CalculatorIcon, id: 'keyline-icons:calculator', label: '계산기', words: '수학' },
  ],
  id: 'tool',
  label: m.icon_group_tool,
});
