import { useState } from 'react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { mediaUrl } from '@/shared/lib/media';
import { Fieldset, FileCard, FileDrop } from '@/shared/ui/form';
import { uploadImage } from './upload-image';

const image = css({ height: 'full', objectFit: 'contain', width: 'full' });

export function ImageField({
  label,
  onChange,
  onError,
  orientation,
  value,
}: {
  label: string;
  onChange: (value: null | string) => void;
  onError: () => void;
  orientation?: 'horizontal' | 'vertical';
  value: null | string;
}) {
  const [pending, setPending] = useState(false);
  return (
    <Fieldset legend={label} orientation={orientation}>
      {value ? (
        <FileCard
          name={value.split('/').at(-1) ?? value}
          onRemove={() => onChange(null)}
          preview={<img alt="" className={image} src={mediaUrl(value)} />}
          removeLabel={m.editor_image_clear()}
        />
      ) : (
        <FileDrop
          accept="image/*"
          compact={orientation === 'horizontal'}
          hint={m.editor_image_hint()}
          onFiles={(files) => {
            const file = files.find((each) => each.type.startsWith('image/'));
            if (file) {
              setPending(true);
              uploadImage(file)
                .then(onChange)
                .catch(onError)
                .finally(() => setPending(false));
            }
          }}
          pending={pending}
          title={m.editor_image_drop()}
        />
      )}
    </Fieldset>
  );
}
