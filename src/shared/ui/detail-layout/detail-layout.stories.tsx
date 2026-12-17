import { expect } from 'storybook/test';
import preview from '#.storybook/preview';
import { DetailLayout } from '.';

const meta = preview.meta({
  args: {
    children: <p>본문</p>,
    foot: <nav aria-label="다른 글">이전 글</nav>,
    head: <h1>제목이 길어서 두 줄로 넘어가도 목차는 본문과 같은 높이에서 시작한다</h1>,
    side: <nav aria-label="목차">목차</nav>,
  },
  component: DetailLayout,
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('본문')).toBeVisible();
  },
});

export const WithoutSide = meta.story({ args: { side: undefined } });
