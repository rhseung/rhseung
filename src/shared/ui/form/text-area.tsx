import { Field } from '@base-ui/react/field';
import type { ComponentProps } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { css, cx } from 'styled-system/css';
import { focusFrom, merge } from './merge-ref';
import type { SurfaceProps } from './surface';
import { control, surface } from './surface';

const styles = {
  area: css({
    height: 'auto',
    lineHeight: 'loose',
    overflow: 'hidden',
    paddingBlock: 'sm',
    resize: 'none',
    width: 'full',
  }),
  count: css({
    '&[data-near]': { color: 'text.neutral.strong' },
    alignSelf: 'flex-end',
    color: 'text.neutral',
    fontVariantNumeric: 'tabular-nums',
    paddingBlockEnd: 'sm',
    textStyle: 'meta.c1',
  }),
};

export type TextAreaProps = Omit<ComponentProps<'textarea'>, 'className' | 'value'> &
  Pick<SurfaceProps, 'variant'> & { value: string };

export function TextArea({ maxLength, ref, value, variant, ...props }: TextAreaProps) {
  const own = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const element = own.current;
    if (element) {
      element.style.height = 'auto';
      element.style.height = `${String(element.scrollHeight)}px`;
    }
  }, [value]);
  const near = maxLength !== undefined && maxLength - value.length <= Math.max(10, maxLength / 10);
  return (
    <div
      className={surface({ layout: 'area', variant })}
      onMouseDown={(event) => focusFrom(event, own.current)}
    >
      <Field.Control
        render={
          <textarea
            {...props}
            className={cx(control, styles.area)}
            maxLength={maxLength}
            ref={merge(own, ref)}
            rows={props.rows ?? 3}
            value={value}
          />
        }
      />
      {maxLength === undefined ? null : (
        <span aria-hidden className={styles.count} data-near={near ? '' : undefined}>
          {value.length} / {maxLength}
        </span>
      )}
    </div>
  );
}
