import { useState } from 'react';
import { expect, screen } from 'storybook/test';
import preview from '#.storybook/preview';
import { ChipField } from '.';

function Tags() {
  const [value, setValue] = useState(['TypeScript', 'Cloudflare']);
  return (
    <div style={{ maxWidth: 400 }}>
      <ChipField
        createLabel={(tag) => `"${tag}" 만들기`}
        emptyLabel="맞는 태그가 없습니다"
        label="태그"
        onValueChange={setValue}
        options={['Tiptap', 'WebGL', 'Rust']}
        placeholder="태그 더하기"
        removeLabel={(tag) => `${tag} 빼기`}
        value={value}
      />
    </div>
  );
}

const meta = preview.meta({ component: Tags });

export const Default = meta.story({});

export const AddsAndRemoves = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: '태그' }), 'Bun');
    await userEvent.click(await screen.findByRole('option', { name: '"Bun" 만들기' }));
    await expect(canvas.getByText('Bun')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Cloudflare 빼기' }));
    await expect(canvas.queryByText('Cloudflare')).not.toBeInTheDocument();
  },
});
