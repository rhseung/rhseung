import { expect } from 'storybook/test';
import CalendarIcon from '~icons/keyline-icons/calendar';
import TagIcon from '~icons/keyline-icons/tag';
import preview from '#.storybook/preview';
import { DetailMeta } from '.';

const meta = preview.meta({
  args: {
    items: [
      { icon: CalendarIcon, id: 'date', label: '2026.08.31' },
      { icon: TagIcon, id: 'tags', label: 'macos, settings' },
    ],
  },
  component: DetailMeta,
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('2026.08.31')).toBeVisible();
  },
});
