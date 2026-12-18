import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '#.storybook/preview';
import { Field, FileCard, FileDrop } from '.';

function Logo() {
  const [file, setFile] = useState<string>();
  return (
    <div style={{ maxWidth: 360 }}>
      <Field.Root>
        <Field.Label>로고</Field.Label>
        {file ? (
          <FileCard
            meta="2.4 KB"
            name={file}
            onRemove={() => setFile(undefined)}
            preview="R"
            removeLabel="로고 빼기"
          />
        ) : (
          <FileDrop
            accept="image/*"
            hint="SVG, PNG. 정사각형"
            onFiles={(files) => setFile(files[0]?.name)}
            title="끌어 놓거나 눌러서 고르기"
          />
        )}
      </Field.Root>
    </div>
  );
}

const meta = preview.meta({ component: Logo });

export const Default = meta.story({});

export const Uploads = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('button', { name: /끌어 놓거나/ }).querySelector('input');
    if (input) {
      await userEvent.upload(input, new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' }));
    }
    await expect(canvas.getByText('logo.svg')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: '로고 빼기' }));
    await expect(canvas.getByRole('button', { name: /끌어 놓거나/ })).toBeVisible();
  },
});
