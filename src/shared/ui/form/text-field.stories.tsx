import { expect } from 'storybook/test';
import SearchIcon from '~icons/keyline-icons/search';
import preview from '#.storybook/preview';
import { TextField } from '.';

const meta = preview.meta({
  args: { 'aria-label': '제목', placeholder: '제목 없음' },
  component: TextField,
});

export const Default = meta.story({});

export const Tiny = meta.story({ args: { size: 'tiny' } });

export const Ghost = meta.story({
  args: { defaultValue: '2026.12', size: 'tiny', variant: 'ghost' },
});

export const Search = meta.story({
  args: {
    'aria-label': '프로젝트 검색',
    icon: SearchIcon,
    placeholder: '제목, 설명, 기술로 찾기',
    shape: 'round',
    size: 'tiny',
    type: 'search',
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('searchbox', { name: '프로젝트 검색' });
    await userEvent.type(input, 'webgl');
    await expect(input).toHaveValue('webgl');
  },
});

export const Affixes = meta.story({
  args: { 'aria-label': '주소 이름', defaultValue: 'rhseung-dev', prefix: '/projects/' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('/projects/'));
    await expect(canvas.getByRole('textbox', { name: '주소 이름' })).toHaveFocus();
  },
});
