import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '#.storybook/preview';
import { Segmented } from '.';

const categories = [
  { label: '전체', value: 'all' },
  { label: '웹', value: 'web' },
  { label: '그래픽스', value: 'graphics' },
  { label: '도구', value: 'tool' },
] as const;

type Category = (typeof categories)[number]['value'];

function Categories() {
  const [value, setValue] = useState<Category>('all');
  return <Segmented aria-label="분류" items={categories} onValueChange={setValue} value={value} />;
}

const meta = preview.meta({ component: Categories });

export const Default = meta.story({});

export const KeepsOneSelected = meta.story({
  play: async ({ canvas, userEvent }) => {
    const web = canvas.getByRole('button', { name: '웹' });
    await userEvent.click(web);
    await expect(web).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(web);
    await expect(web).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  },
});
