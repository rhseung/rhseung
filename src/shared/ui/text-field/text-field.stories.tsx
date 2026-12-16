import { expect } from 'storybook/test';
import SearchIcon from '~icons/keyline-icons/search';
import preview from '#.storybook/preview';
import { TextField } from '.';

const meta = preview.meta({
  args: {
    'aria-label': '프로젝트 검색',
    icon: SearchIcon,
    placeholder: '제목, 설명, 기술로 찾기',
    type: 'search',
  },
  component: TextField,
});

export const Default = meta.story({});

export const Types = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('searchbox', { name: '프로젝트 검색' });
    await userEvent.type(input, 'webgl');
    await expect(input).toHaveValue('webgl');
  },
});
