import { expect, fn, screen, waitFor } from 'storybook/test';
import { css } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import MoreIcon from '~icons/keyline-icons/more-horizontal';
import preview from '#.storybook/preview';
import { IconButton } from '@/shared/ui/button';
import { ContextMenu, Menu } from '.';

const onRemove = fn();

function NoteActions() {
  return (
    <Menu.Root>
      <Menu.Trigger render={<IconButton aria-label="노트 메뉴" />}>
        <MoreIcon aria-hidden />
      </Menu.Trigger>
      <Menu.Popup>
        <Menu.Item>링크 복사</Menu.Item>
        <Menu.Item>편집</Menu.Item>
        <Menu.Separator />
        <Menu.Item onClick={onRemove} tone="danger">
          <BinIcon aria-hidden />
          삭제
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  );
}

const meta = preview.meta({ component: NoteActions });

export const Closed = meta.story({});

export const Opens = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '노트 메뉴' }));
    const menu = await screen.findByRole('menu');
    await waitFor(() => expect(menu).toBeVisible());
    await userEvent.click(screen.getByRole('menuitem', { name: '삭제' }));
    await expect(onRemove).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  },
});

function Area() {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger className={css({ padding: 'xl' })}>오른쪽 클릭</ContextMenu.Trigger>
      <ContextMenu.Popup>
        <ContextMenu.Item>복사</ContextMenu.Item>
        <ContextMenu.SubmenuRoot>
          <ContextMenu.SubmenuTrigger>바꾸기</ContextMenu.SubmenuTrigger>
          <Menu.Popup>
            <Menu.Item>제목</Menu.Item>
          </Menu.Popup>
        </ContextMenu.SubmenuRoot>
      </ContextMenu.Popup>
    </ContextMenu.Root>
  );
}

export const Context = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: '[MouseRight]', target: canvas.getByText('오른쪽 클릭') });
    await waitFor(() => expect(screen.getByRole('menuitem', { name: '복사' })).toBeVisible());
  },
  render: () => <Area />,
});
