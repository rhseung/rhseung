import { Input } from '@base-ui/react/input';
import type { ComponentProps, ComponentType, ReactNode, SVGProps } from 'react';
import { useRef } from 'react';
import { focusFrom, merge } from './merge-ref';
import type { SurfaceProps } from './surface';
import { control, surface } from './surface';

export type TextFieldProps = Omit<ComponentProps<typeof Input>, 'className' | 'prefix' | 'size'> &
  SurfaceProps & {
    icon?: ComponentType<SVGProps<SVGSVGElement>>;
    prefix?: ReactNode;
    suffix?: ReactNode;
    trailing?: ReactNode;
  };

export function TextField({
  icon: Icon,
  prefix,
  ref,
  shape,
  size,
  suffix,
  trailing,
  variant,
  ...props
}: TextFieldProps) {
  const own = useRef<HTMLInputElement>(null);
  return (
    <div
      className={surface({ shape, size, variant })}
      onMouseDown={(event) => focusFrom(event, own.current)}
    >
      {Icon ? <Icon aria-hidden /> : null}
      {prefix ? <span data-affix="">{prefix}</span> : null}
      <Input {...props} className={control} ref={merge(own, ref)} />
      {suffix ? <span data-affix="">{suffix}</span> : null}
      {trailing}
    </div>
  );
}
