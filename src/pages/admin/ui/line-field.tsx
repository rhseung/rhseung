import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { css } from 'styled-system/css';

export const fieldStyles = {
  summary: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'transparent',
    color: 'text.neutral',
    outline: 'none',
    overflow: 'hidden',
    resize: 'none',
    textStyle: 'body.b1',
    width: 'full',
  }),
  title: css({
    _placeholder: { color: 'text.placeholder' },
    '&[data-invalid]::placeholder': { color: 'text.danger' },
    bg: 'transparent',
    color: 'text.neutral.strong',
    outline: 'none',
    overflow: 'hidden',
    resize: 'none',
    smDown: { textStyle: 'headline.compact' },
    textStyle: 'headline.h1',
    width: 'full',
  }),
};

export function LineField({
  className,
  invalid = false,
  label,
  next,
  onChange,
  placeholder,
  ref,
  value,
}: {
  className: string;
  invalid?: boolean;
  label: string;
  next: () => void;
  onChange: (value: string) => void;
  placeholder: string;
  ref?: RefObject<HTMLTextAreaElement | null>;
  value: string;
}) {
  const own = useRef<HTMLTextAreaElement>(null);
  const field = ref ?? own;
  useLayoutEffect(() => {
    const element = field.current;
    if (element) {
      element.style.height = 'auto';
      element.style.height = `${String(element.scrollHeight)}px`;
    }
  }, [field, value]);
  return (
    <textarea
      aria-invalid={invalid}
      aria-label={label}
      className={className}
      data-invalid={invalid ? '' : undefined}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          next();
        }
      }}
      placeholder={placeholder}
      ref={field}
      rows={1}
      spellCheck={false}
      value={value}
    />
  );
}
