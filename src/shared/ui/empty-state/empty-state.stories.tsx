import { expect } from 'storybook/test';
import FlaskIcon from '~icons/keyline-icons/flask-conical';
import preview from '#.storybook/preview';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '.';

const meta = preview.meta({
  args: { children: '아직 공개한 연구가 없다.' },
  component: EmptyState,
});

export const Default = meta.story({
  args: { icon: FlaskIcon },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('아직 공개한 연구가 없다.')).toBeVisible();
  },
});

export const WithAction = meta.story({
  args: {
    action: (
      <Button size="tiny" variant="soft">
        조건 지우기
      </Button>
    ),
    children: '조건에 맞는 프로젝트가 없다.',
  },
});
