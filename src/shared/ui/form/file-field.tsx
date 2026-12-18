import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import { css } from 'styled-system/css';
import UploadIcon from '~icons/keyline-icons/upload';
import XIcon from '~icons/keyline-icons/x';
import { IconButton } from '../button';
import { Spinner } from '../pending';

const styles = {
  card: css({
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'panel',
    display: 'flex',
    gap: 'stack',
    padding: 'sm',
    paddingInlineEnd: 'stack',
  }),
  drop: css({
    _focusVisible: { outline: '2px solid {colors.bg.scheme.solid}', outlineOffset: 'focus' },
    '&[data-dragging]': { bg: 'bg.scheme.soft', borderColor: 'bg.scheme.solid' },
    alignContent: 'center',
    borderColor: 'border.neutral.strong',
    borderRadius: 'panel',
    borderStyle: 'dashed',
    borderWidth: 'hairline',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'grid',
    gap: 'xs',
    justifyItems: 'center',
    minHeight: 'field.drop',
    padding: 'md',
    stateLayer: 'base',
    textAlign: 'center',
    width: 'full',
  }),
  dropHint: css({ color: 'text.neutral', textStyle: 'body.b3' }),
  dropIcon: css({ color: 'text.neutral', height: 'icon.drop', width: 'icon.drop' }),
  dropTitle: css({ textStyle: 'label.base' }),
  hidden: css({ display: 'none' }),
  meta: css({ color: 'text.neutral', textStyle: 'body.b3' }),
  name: css({
    color: 'text.neutral.strong',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textStyle: 'field',
    whiteSpace: 'nowrap',
  }),
  preview: css({
    alignItems: 'center',
    bg: 'bg.base',
    borderRadius: 'md',
    display: 'flex',
    flex: 'none',
    height: 'file.preview',
    justifyContent: 'center',
    overflow: 'hidden',
    width: 'file.preview',
  }),
  text: css({ display: 'flex', flex: '1', flexDirection: 'column', minWidth: 'zero' }),
};

export function FileDrop({
  accept,
  hint,
  onFiles,
  pending = false,
  title,
}: {
  accept?: string;
  hint?: ReactNode;
  onFiles: (files: File[]) => void;
  pending?: boolean;
  title: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return (
    <button
      aria-busy={pending || undefined}
      className={styles.drop}
      data-dragging={dragging ? '' : undefined}
      disabled={pending}
      onClick={() => input.current?.click()}
      onDragLeave={() => setDragging(false)}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onFiles([...event.dataTransfer.files]);
      }}
      type="button"
    >
      <input
        accept={accept}
        className={styles.hidden}
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = '';
        }}
        ref={input}
        tabIndex={-1}
        type="file"
      />
      {pending ? <Spinner /> : <UploadIcon aria-hidden className={styles.dropIcon} />}
      <span className={styles.dropTitle}>{title}</span>
      {hint ? <span className={styles.dropHint}>{hint}</span> : null}
    </button>
  );
}

export function FileCard({
  meta,
  name,
  onRemove,
  preview,
  removeLabel,
}: {
  meta?: ReactNode;
  name: ReactNode;
  onRemove: () => void;
  preview: ReactNode;
  removeLabel: string;
}) {
  return (
    <div className={styles.card}>
      <span className={styles.preview}>{preview}</span>
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        {meta ? <span className={styles.meta}>{meta}</span> : null}
      </span>
      <IconButton aria-label={removeLabel} onClick={onRemove}>
        <XIcon aria-hidden />
      </IconButton>
    </div>
  );
}
