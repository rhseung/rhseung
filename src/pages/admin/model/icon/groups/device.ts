import BotIcon from '~icons/keyline-icons/bot';
import CameraIcon from '~icons/keyline-icons/camera';
import CpuIcon from '~icons/keyline-icons/cpu';
import GamepadIcon from '~icons/keyline-icons/gamepad';
import HeadphonesIcon from '~icons/keyline-icons/headphones';
import LaptopIcon from '~icons/keyline-icons/laptop';
import MonitorIcon from '~icons/keyline-icons/monitor';
import SmartphoneIcon from '~icons/keyline-icons/smartphone';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const device = defineIconGroup({
  icons: [
    { icon: CpuIcon, id: 'keyline-icons:cpu', label: '칩', words: '반도체 하드웨어' },
    { icon: LaptopIcon, id: 'keyline-icons:laptop', label: '노트북', words: '컴퓨터' },
    { icon: SmartphoneIcon, id: 'keyline-icons:smartphone', label: '휴대폰', words: '모바일 앱' },
    { icon: MonitorIcon, id: 'keyline-icons:monitor', label: '모니터', words: '화면' },
    { icon: BotIcon, id: 'keyline-icons:bot', label: '로봇', words: '인공지능' },
    { icon: GamepadIcon, id: 'keyline-icons:gamepad', label: '게임기', words: '게임' },
    { icon: CameraIcon, id: 'keyline-icons:camera', label: '카메라', words: '사진' },
    { icon: HeadphonesIcon, id: 'keyline-icons:headphones', label: '헤드폰', words: '음악 소리' },
  ],
  id: 'device',
  label: m.icon_group_device,
});
