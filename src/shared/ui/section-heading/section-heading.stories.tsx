import FolderIcon from '~icons/keyline-icons/folder';
import preview from '#.storybook/preview';
import { SectionHeading } from '.';

const meta = preview.meta({
  args: {
    section: { icon: FolderIcon, keywords: [], label: () => '프로젝트', order: 1, path: '/' },
  },
  component: SectionHeading,
  globals: { scheme: 'blue' },
});

export const Default = meta.story({});
