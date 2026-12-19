import { expect, waitFor } from 'storybook/test';
import preview from '#.storybook/preview';
import { documentToTree } from '@/shared/lib/document';
import { Markdown } from '.';
import blocksDocument from './blocks.fixture.json';
import proseDocument from './prose.fixture.json';

const prose = await documentToTree(proseDocument);
const blocks = await documentToTree(blocksDocument);

const meta = preview.meta({ args: { tree: prose }, component: Markdown });

export const Prose = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '문단과 목록' })).toBeVisible();
    await expect(canvas.getByRole('checkbox', { name: '끝낸 일' })).toBeChecked();
  },
});

export const Blocks = meta.story({
  args: { tree: blocks },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('src/')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /9줄 더 보기|Show 9 more lines/ }));
    await waitFor(() =>
      expect(canvas.queryByRole('button', { name: /더 보기|more lines/ })).not.toBeInTheDocument(),
    );
    await expect(canvas.getAllByRole('note')).toHaveLength(2);
  },
});
