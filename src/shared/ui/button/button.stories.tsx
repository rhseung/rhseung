import { expect, fn } from 'storybook/test';
import BinIcon from '~icons/keyline-icons/bin';
import preview from '#.storybook/preview';
import { Button } from '.';

const meta = preview.meta({
  args: { children: '저장', onClick: fn() },
  component: Button,
});

export const Ghost = meta.story({});

export const Soft = meta.story({ args: { variant: 'soft' } });

export const Solid = meta.story({ args: { variant: 'solid' } });

export const Outline = meta.story({ args: { variant: 'outline' } });

export const Danger = meta.story({
  args: {
    children: (
      <>
        <BinIcon aria-hidden />
        삭제
      </>
    ),
    tone: 'danger',
    variant: 'solid',
  },
});

export const Tiny = meta.story({ args: { size: 'tiny', variant: 'soft' } });

export const Disabled = meta.story({
  args: { disabled: true, variant: 'solid' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const Clicks = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '저장' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});
