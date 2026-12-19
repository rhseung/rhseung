import { expect } from 'storybook/test';
import { css } from 'styled-system/css';
import preview from '#.storybook/preview';
import { ScrollArea } from '.';

const meta = preview.meta({
  args: {
    children: (
      <ul>
        {Array.from({ length: 30 }, (_, index) => (
          <li key={index}>항목 {index + 1}</li>
        ))}
      </ul>
    ),
    className: css({ height: '[160px]', width: '[200px]' }),
  },
  component: ScrollArea,
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('항목 1')).toBeVisible();
  },
});
