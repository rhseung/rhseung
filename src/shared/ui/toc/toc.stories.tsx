import { expect, screen, waitFor } from 'storybook/test';
import preview from '#.storybook/preview';
import { SideToc, TocSheet } from '.';

const entries = [
  { depth: 2, id: 'overview', text: '개요' },
  { depth: 2, id: 'system', text: '시스템 설정' },
  { depth: 3, id: 'computer-name', text: '컴퓨터 이름' },
  { depth: 3, id: 'input-source', text: '한/영 키 변경' },
  { depth: 2, id: 'apps', text: '필수 앱' },
] as const;

const meta = preview.meta({
  args: { active: 'system', entries: [...entries] },
  component: SideToc,
});

export const Side = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '시스템 설정' })).toHaveAttribute(
      'aria-current',
      'location',
    );
  },
});

export const Sheet = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /목차 열기|Open contents/ }));
    const sheet = await screen.findByRole('dialog');
    await waitFor(() => expect(sheet).toBeVisible());
    await expect(screen.getByRole('link', { name: '시스템 설정' })).toHaveAttribute(
      'aria-current',
      'location',
    );
    await userEvent.click(screen.getByRole('button', { name: /목차 닫기|Close contents/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  },
  render: (args) => <TocSheet {...args} />,
});
