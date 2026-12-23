import AppleIcon from '~icons/simple-icons/apple';
import ArxivIcon from '~icons/simple-icons/arxiv';
import DiscordIcon from '~icons/simple-icons/discord';
import DockerIcon from '~icons/simple-icons/docker';
import FigmaIcon from '~icons/simple-icons/figma';
import GithubIcon from '~icons/simple-icons/github';
import GitlabIcon from '~icons/simple-icons/gitlab';
import GoogleplayIcon from '~icons/simple-icons/googleplay';
import NotionIcon from '~icons/simple-icons/notion';
import NpmIcon from '~icons/simple-icons/npm';
import PypiIcon from '~icons/simple-icons/pypi';
import YoutubeIcon from '~icons/simple-icons/youtube';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const logo = defineIconGroup({
  icons: [
    { icon: GithubIcon, id: 'simple-icons:github', label: 'GitHub', words: '깃허브' },
    { icon: NpmIcon, id: 'simple-icons:npm', label: 'npm', words: '패키지' },
    { icon: YoutubeIcon, id: 'simple-icons:youtube', label: 'YouTube', words: '유튜브 영상' },
    { icon: FigmaIcon, id: 'simple-icons:figma', label: 'Figma', words: '피그마' },
    { icon: ArxivIcon, id: 'simple-icons:arxiv', label: 'arXiv', words: '논문' },
    {
      icon: GoogleplayIcon,
      id: 'simple-icons:googleplay',
      label: 'Google Play',
      words: '구글 플레이',
    },
    { icon: AppleIcon, id: 'simple-icons:apple', label: 'Apple', words: '애플 앱스토어' },
    { icon: PypiIcon, id: 'simple-icons:pypi', label: 'PyPI', words: '파이썬' },
    { icon: DockerIcon, id: 'simple-icons:docker', label: 'Docker', words: '도커' },
    { icon: DiscordIcon, id: 'simple-icons:discord', label: 'Discord', words: '디스코드' },
    { icon: NotionIcon, id: 'simple-icons:notion', label: 'Notion', words: '노션' },
    { icon: GitlabIcon, id: 'simple-icons:gitlab', label: 'GitLab', words: '깃랩' },
  ],
  id: 'logo',
  label: m.icon_group_logo,
});
