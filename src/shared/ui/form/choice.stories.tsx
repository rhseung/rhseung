import { expect } from 'storybook/test';
import preview from '#.storybook/preview';
import { Checkbox, Field, Switch } from '.';

function Choices() {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 400 }}>
      <Field.Root orientation="horizontal">
        <Field.Label>목록에 보이기</Field.Label>
        <Switch />
      </Field.Root>
      <Checkbox>저장하면 바로 배포하기</Checkbox>
    </div>
  );
}

const meta = preview.meta({ component: Choices });

export const Default = meta.story({});

export const Toggles = meta.story({
  play: async ({ canvas, userEvent }) => {
    const visible = canvas.getByRole('switch', { name: '목록에 보이기' });
    await userEvent.click(visible);
    await expect(visible).toBeChecked();
    const deploy = canvas.getByRole('checkbox', { name: '저장하면 바로 배포하기' });
    await userEvent.click(canvas.getByText('저장하면 바로 배포하기'));
    await expect(deploy).toBeChecked();
  },
});
