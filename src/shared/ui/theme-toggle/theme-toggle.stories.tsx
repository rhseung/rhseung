import { expect, waitFor } from 'storybook/test';
import preview from '#.storybook/preview';
import { ThemeToggle } from '.';

const meta = preview.meta({ component: ThemeToggle });

export const Default = meta.story({});

export const CyclesThroughModes = meta.story({
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button');
    const first = toggle.getAttribute('aria-label');
    await userEvent.click(toggle);
    await waitFor(() => expect(toggle.getAttribute('aria-label')).not.toBe(first));
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    await waitFor(() => expect(toggle.getAttribute('aria-label')).toBe(first));
  },
});
