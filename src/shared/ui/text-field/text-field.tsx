import type { ComponentProps, ComponentType, SVGProps } from 'react';
import { css } from 'styled-system/css';

const field = css({
  _focusWithin: { outline: '2px solid {colors.bg.scheme.solid}', outlineOffset: 'focus' },
  alignItems: 'center',
  bg: 'bg.neutral.soft',
  borderRadius: 'full',
  color: 'text.neutral.strong',
  cornerShape: 'round',
  display: 'flex',
  gap: 'sm',
  minHeight: 'control',
  paddingInline: 'segment.inline',
  textStyle: 'field',
  width: 'full',
});

const input = css({
  _placeholder: { color: 'text.placeholder' },
  bg: 'transparent',
  color: 'inherit',
  flex: '1',
  font: 'inherit',
  letterSpacing: 'none',
  minWidth: 'zero',
  outline: 'none',
  width: 'full',
});

const glyph = css({ color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' });

export type TextFieldProps = Omit<ComponentProps<'input'>, 'className'> & {
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
};

export function TextField({ icon: Icon, ...props }: TextFieldProps) {
  return (
    <label className={field}>
      {Icon ? <Icon aria-hidden className={glyph} /> : null}
      <input {...props} className={input} />
    </label>
  );
}
