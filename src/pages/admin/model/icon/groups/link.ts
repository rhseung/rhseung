import ArrowUpRightIcon from '~icons/keyline-icons/arrow-up-right';
import CirclePlayIcon from '~icons/keyline-icons/circle-play';
import DownloadIcon from '~icons/keyline-icons/download';
import LinkIcon from '~icons/keyline-icons/link';
import MailIcon from '~icons/keyline-icons/mail';
import PlayIcon from '~icons/keyline-icons/play';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const link = defineIconGroup({
  icons: [
    { icon: LinkIcon, id: 'keyline-icons:link', label: '사슬', words: '주소' },
    {
      icon: ArrowUpRightIcon,
      id: 'keyline-icons:arrow-up-right',
      label: '바깥 화살표',
      words: '사이트 열기',
    },
    { icon: DownloadIcon, id: 'keyline-icons:download', label: '내려받기', words: '다운로드' },
    { icon: CirclePlayIcon, id: 'keyline-icons:circle-play', label: '재생', words: '영상 데모' },
    { icon: PlayIcon, id: 'keyline-icons:play', label: '시작', words: '영상 데모' },
    { icon: MailIcon, id: 'keyline-icons:mail', label: '편지', words: '메일' },
  ],
  id: 'link',
  label: m.icon_group_link,
});
