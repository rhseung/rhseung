import BookOpenIcon from '~icons/keyline-icons/book-open';
import FeatherIcon from '~icons/keyline-icons/feather';
import FileTextIcon from '~icons/keyline-icons/file-text';
import FilmIcon from '~icons/keyline-icons/film';
import ImageIcon from '~icons/keyline-icons/image';
import NewspaperIcon from '~icons/keyline-icons/newspaper';
import PaletteIcon from '~icons/keyline-icons/palette';
import ShapesIcon from '~icons/keyline-icons/shapes';
import { m } from '@/shared/i18n';
import { defineIconGroup } from '../group';

export const writing = defineIconGroup({
  icons: [
    { icon: BookOpenIcon, id: 'keyline-icons:book-open', label: '책', words: '문서 읽기' },
    { icon: FileTextIcon, id: 'keyline-icons:file-text', label: '문서', words: '논문 글' },
    { icon: NewspaperIcon, id: 'keyline-icons:newspaper', label: '신문', words: '기사' },
    { icon: FeatherIcon, id: 'keyline-icons:feather', label: '깃털', words: '글' },
    { icon: ImageIcon, id: 'keyline-icons:image', label: '그림', words: '사진' },
    { icon: FilmIcon, id: 'keyline-icons:film', label: '영상', words: '영화' },
    { icon: PaletteIcon, id: 'keyline-icons:palette', label: '팔레트', words: '디자인 색' },
    { icon: ShapesIcon, id: 'keyline-icons:shapes', label: '도형', words: '모양 디자인' },
  ],
  id: 'writing',
  label: m.icon_group_writing,
});
