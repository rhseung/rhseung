import { expect } from 'storybook/test';
import { css } from 'styled-system/css';
import preview from '#.storybook/preview';
import { PendingText, Spinner } from '.';

function Saving() {
  return (
    <span
      className={css({
        '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
        alignItems: 'center',
        color: 'text.neutral',
        display: 'inline-flex',
        gap: 'xs',
        textStyle: 'meta.c1',
      })}
      role="status"
    >
      <Spinner />
      <PendingText>저장 중</PendingText>
    </span>
  );
}

const meta = preview.meta({ component: Saving });

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('저장 중');
  },
});
