import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '#.storybook/preview';
import { AddRow, SortableList, TextField } from '.';

function Categories() {
  const [items, setItems] = useState(['서비스', '그래픽스와 로봇', '실험']);
  return (
    <div style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
      <SortableList
        handleLabel={(index) => `${items[index] ?? ''} 옮기기`}
        itemKey={(item) => item}
        items={items}
        onMove={(from, to) => {
          const next = [...items];
          const [moved] = next.splice(from, 1);
          if (moved !== undefined) {
            next.splice(to, 0, moved);
          }
          setItems(next);
        }}
        renderItem={(item) => <TextField aria-label={item} readOnly value={item} />}
      />
      <AddRow onClick={() => setItems([...items, `분류 ${String(items.length + 1)}`])}>
        분류 더하기
      </AddRow>
    </div>
  );
}

const meta = preview.meta({ component: Categories });

export const Default = meta.story({});

export const MovesWithKeys = meta.story({
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: '실험 옮기기' }).focus();
    await userEvent.keyboard('{ArrowUp}');
    const [first, second, third] = canvas.getAllByRole('textbox');
    await expect(first).toHaveValue('서비스');
    await expect(second).toHaveValue('실험');
    await expect(third).toHaveValue('그래픽스와 로봇');
    await expect(canvas.getByRole('button', { name: '실험 옮기기' })).toHaveFocus();
  },
});
