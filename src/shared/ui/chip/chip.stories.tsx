import { expect } from 'storybook/test';
import preview from '#.storybook/preview';
import { Chip } from '.';

const meta = preview.meta({
  args: { children: 'WebGL' },
  component: Chip,
});

export const Off = meta.story({});

export const On = meta.story({ args: { defaultPressed: true } });

export const Toggles = meta.story({
  play: async ({ canvas, userEvent }) => {
    const chip = canvas.getByRole('button', { name: 'WebGL' });
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
  },
});
