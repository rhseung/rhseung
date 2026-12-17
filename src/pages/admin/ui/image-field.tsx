import { useRef, useState } from 'react';
import { css } from 'styled-system/css';
import UploadIcon from '~icons/keyline-icons/upload';
import XIcon from '~icons/keyline-icons/x';
import { m } from '@/shared/i18n';
import { mediaUrl } from '@/shared/lib/media';
import { Button, IconButton } from '@/shared/ui/button';
import { imageFiles, uploadImage } from './upload-image';

const styles = {
  actions: css({ alignItems: 'center', display: 'flex', gap: 'xs' }),
  frame: css({
    alignItems: 'center',
    aspectRatio: '1',
    bg: 'bg.neutral.soft',
    borderRadius: 'lg',
    display: 'flex',
    justifyContent: 'center',
    overflow: 'hidden',
    width: 'thumb',
  }),
  hidden: css({ display: 'none' }),
  image: css({ height: 'full', objectFit: 'contain', width: 'full' }),
  label: css({
    color: 'text.neutral.strong',
    fontWeight: 'semibold',
    marginBlockEnd: 'xs',
    textStyle: 'block.toc',
  }),
  root: css({ display: 'flex', flexDirection: 'column', gap: 'xs' }),
};

export function ImageField({
  label,
  onChange,
  onError,
  value,
}: {
  label: string;
  onChange: (value: null | string) => void;
  onError: () => void;
  value: null | string;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  return (
    <section className={styles.root}>
      <span className={styles.label}>{label}</span>
      {value ? (
        <div className={styles.frame}>
          <img alt="" className={styles.image} src={mediaUrl(value)} />
        </div>
      ) : null}
      <div className={styles.actions}>
        <input
          accept="image/*"
          className={styles.hidden}
          onChange={(event) => {
            const [file] = imageFiles(event.target.files);
            event.target.value = '';
            if (file) {
              setPending(true);
              uploadImage(file)
                .then(onChange)
                .catch(onError)
                .finally(() => setPending(false));
            }
          }}
          ref={picker}
          tabIndex={-1}
          type="file"
        />
        <Button
          onClick={() => picker.current?.click()}
          pending={pending}
          size="tiny"
          variant="soft"
        >
          <UploadIcon aria-hidden />
          {m.editor_image_upload()}
        </Button>
        {value ? (
          <IconButton
            aria-label={m.editor_image_clear()}
            onClick={() => onChange(null)}
            size="tiny"
          >
            <XIcon aria-hidden />
          </IconButton>
        ) : null}
      </div>
    </section>
  );
}
