import { useState } from 'react';
import { expect, screen, waitFor } from 'storybook/test';
import preview from '#.storybook/preview';
import { Field, Select } from '.';

const categories = [
  { label: '서비스', value: 'service' },
  { label: '그래픽스와 로봇', value: 'graphics' },
  { label: '라이브러리와 도구', value: 'library' },
] as const;

type Category = (typeof categories)[number]['value'];

function CategoryField() {
  const [value, setValue] = useState<Category>('graphics');
  const [editing, setEditing] = useState(false);
  return (
    <div style={{ maxWidth: 320 }}>
      <Field.Root>
        <Field.Label>분류</Field.Label>
        <Select
          action={{ label: '분류 고치기', onSelect: () => setEditing(true) }}
          items={[...categories]}
          onValueChange={setValue}
          value={value}
        />
      </Field.Root>
      {editing ? <p>분류 고치는 중</p> : null}
    </div>
  );
}

const meta = preview.meta({ component: CategoryField });

export const Default = meta.story({});

export const PicksAnOption = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: '분류' }));
    await userEvent.click(await screen.findByRole('option', { name: '서비스' }));
    await waitFor(() =>
      expect(canvas.getByRole('combobox', { name: '분류' })).toHaveTextContent('서비스'),
    );
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
  },
});

export const RunsTheAction = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: '분류' }));
    await userEvent.click(await screen.findByRole('option', { name: '분류 고치기' }));
    await waitFor(() => expect(canvas.getByText('분류 고치는 중')).toBeInTheDocument());
    await waitFor(() =>
      expect(canvas.getByRole('combobox', { name: '분류' })).toHaveTextContent('그래픽스와 로봇'),
    );
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
  },
});
