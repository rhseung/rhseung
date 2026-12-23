import FlagIcon from '~icons/keyline-icons/flag';
import HeartIcon from '~icons/keyline-icons/heart';
import LightbulbIcon from '~icons/keyline-icons/lightbulb';
import MapIcon from '~icons/keyline-icons/map';
import RocketIcon from '~icons/keyline-icons/rocket';
import StarIcon from '~icons/keyline-icons/star';
import TrophyIcon from '~icons/keyline-icons/trophy';
import UsersIcon from '~icons/keyline-icons/users';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const other = defineIconGroup({
  icons: [
    { icon: RocketIcon, id: 'keyline-icons:rocket', label: '로켓', words: '출시 배포' },
    { icon: LightbulbIcon, id: 'keyline-icons:lightbulb', label: '전구', words: '아이디어' },
    { icon: StarIcon, id: 'keyline-icons:star', label: '별', words: '' },
    { icon: HeartIcon, id: 'keyline-icons:heart', label: '하트', words: '좋아요' },
    { icon: FlagIcon, id: 'keyline-icons:flag', label: '깃발', words: '목표' },
    { icon: TrophyIcon, id: 'keyline-icons:trophy', label: '트로피', words: '상 대회' },
    { icon: MapIcon, id: 'keyline-icons:map', label: '지도', words: '위치' },
    { icon: UsersIcon, id: 'keyline-icons:users', label: '사람들', words: '팀 모임' },
  ],
  id: 'other',
  label: m.icon_group_other,
});
