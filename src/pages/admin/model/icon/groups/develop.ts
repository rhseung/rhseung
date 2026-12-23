import AppWindowIcon from '~icons/keyline-icons/app-window';
import CloudIcon from '~icons/keyline-icons/cloud';
import CodeIcon from '~icons/keyline-icons/code';
import DatabaseIcon from '~icons/keyline-icons/database';
import GitBranchIcon from '~icons/keyline-icons/git-branch';
import GlobeIcon from '~icons/keyline-icons/globe';
import ServerIcon from '~icons/keyline-icons/server';
import TerminalIcon from '~icons/keyline-icons/terminal';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const develop = defineIconGroup({
  icons: [
    {
      icon: AppWindowIcon,
      id: 'keyline-icons:app-window',
      label: '앱 창',
      words: '프로그램 서비스',
    },
    { icon: GlobeIcon, id: 'keyline-icons:globe', label: '지구', words: '웹 사이트' },
    { icon: TerminalIcon, id: 'keyline-icons:terminal', label: '터미널', words: '명령줄' },
    { icon: CodeIcon, id: 'keyline-icons:code', label: '코드', words: '개발' },
    { icon: GitBranchIcon, id: 'keyline-icons:git-branch', label: '브랜치', words: '깃' },
    { icon: ServerIcon, id: 'keyline-icons:server', label: '서버', words: '' },
    { icon: DatabaseIcon, id: 'keyline-icons:database', label: '데이터베이스', words: '디비' },
    { icon: CloudIcon, id: 'keyline-icons:cloud', label: '구름', words: '클라우드' },
  ],
  id: 'develop',
  label: m.icon_group_develop,
});
