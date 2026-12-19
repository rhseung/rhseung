import { expect, screen, waitFor } from 'storybook/test';
import preview from '#.storybook/preview';
import { Button } from '@/shared/ui/button';
import { Dialog } from '.';

function RemoveNote() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Button tone="danger" variant="soft" />}>노트 삭제</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title>노트를 삭제할까요?</Dialog.Title>
        <Dialog.Description>삭제한 노트는 되돌릴 수 없습니다.</Dialog.Description>
        <Dialog.Actions>
          <Dialog.Close render={<Button variant="soft" />}>취소</Dialog.Close>
          <Dialog.Close render={<Button tone="danger" variant="solid" />}>삭제</Dialog.Close>
        </Dialog.Actions>
      </Dialog.Popup>
    </Dialog.Root>
  );
}

const meta = preview.meta({ component: RemoveNote });

export const Closed = meta.story({});

export const OpensAndCloses = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '노트 삭제' }));
    const dialog = await screen.findByRole('dialog', { name: '노트를 삭제할까요?' });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(screen.getByRole('button', { name: '취소' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  },
});
