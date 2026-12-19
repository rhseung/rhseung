import { expect, screen, waitFor } from 'storybook/test';
import { css } from 'styled-system/css';
import XIcon from '~icons/keyline-icons/x';
import preview from '#.storybook/preview';
import { Button, IconButton } from '@/shared/ui/button';
import { Drawer } from '.';

function Contents({ side }: { side: 'down' | 'right' }) {
  return (
    <Drawer.Root swipeDirection={side}>
      <Drawer.Trigger render={<Button variant="soft" />}>목차</Drawer.Trigger>
      <Drawer.Popup>
        <header
          className={css({
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'space-between',
          })}
        >
          <Drawer.Title>목차</Drawer.Title>
          <Drawer.Close render={<IconButton aria-label="닫기" />}>
            <XIcon aria-hidden />
          </Drawer.Close>
        </header>
      </Drawer.Popup>
    </Drawer.Root>
  );
}

const meta = preview.meta({ args: { side: 'down' }, component: Contents });

export const Sheet = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '목차' }));
    const drawer = await screen.findByRole('dialog', { name: '목차' });
    await waitFor(() => expect(drawer).toBeVisible());
    await userEvent.click(screen.getByRole('button', { name: '닫기' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  },
});

export const Side = meta.story({ args: { side: 'right' } });
