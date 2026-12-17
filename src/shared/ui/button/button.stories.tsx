import { expect, fn } from 'storybook/test';
import { css } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import SearchIcon from '~icons/keyline-icons/search';
import preview from '#.storybook/preview';
import { Button, IconButton } from '.';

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

export const Icon = meta.story({
  render: () => (
    <div className={css({ alignItems: 'center', display: 'flex', gap: 'sm' })}>
      <IconButton aria-label="검색">
        <SearchIcon aria-hidden />
      </IconButton>
      <IconButton aria-label="검색" variant="soft">
        <SearchIcon aria-hidden />
      </IconButton>
      <IconButton aria-label="검색" variant="outline">
        <SearchIcon aria-hidden />
      </IconButton>
      <IconButton aria-label="검색" size="tiny" variant="solid">
        <SearchIcon aria-hidden />
      </IconButton>
    </div>
  ),
});

export const Pending = meta.story({
  args: { children: '저장', pending: true, variant: 'solid' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: '저장' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
  },
});
