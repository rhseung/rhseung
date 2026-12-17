import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';
import { css } from 'styled-system/css';

const popup = css({
  _ending: { opacity: 'hidden', transform: 'scale(0.96)' },
  _starting: { opacity: 'hidden', transform: 'scale(0.96)' },
  '&:has(kbd)': { paddingInlineEnd: 'xs' },
  bg: 'bg.neutral.solid',
  borderRadius: 'standard',
  color: 'text.on.neutral.solid',
  maxWidth: 'dialog',
  paddingBlock: 'xs',
  paddingInline: 'sm',
  pointerEvents: 'none',
  textStyle: 'meta.c1',
  transformOrigin: 'var(--transform-origin)',
  transitionDuration: 'fast',
  transitionProperty: 'opacity, transform',
  transitionTimingFunction: 'out',
});

const positioner = css({ zIndex: 'popup' });

const row = css({ alignItems: 'center', display: 'inline-flex', gap: 'sm' });

const keyGroup = css({ display: 'inline-flex', gap: 'segment.gap' });

const key = css({
  alignItems: 'center',
  bg: 'text.on.neutral.solid/15',
  borderRadius: 'tile.sm',
  display: 'inline-flex',
  height: 'kbd.compact',
  justifyContent: 'center',
  minWidth: 'kbd.compact',
  paddingInline: 'segment.inset',
  textStyle: 'kbd.compact',
});

function shortcutKeys(keys: readonly string[]) {
  const mac = /Mac|iPhone|iPad/.test(navigator.userAgent);
  return keys.map((name) => (name === 'mod' ? (mac ? '⌘' : 'Ctrl') : name));
}

function Label({ keys, label }: { keys: readonly string[] | undefined; label: ReactNode }) {
  if (!keys) {
    return label;
  }
  return (
    <span className={row}>
      {label}
      <span className={keyGroup}>
        {shortcutKeys(keys).map((name) => (
          <kbd className={key} key={name}>
            {name}
          </kbd>
        ))}
      </span>
    </span>
  );
}

type Side = 'bottom' | 'left' | 'right' | 'top';

function Popup({ children, side }: { children: ReactNode; side: Side }) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner className={positioner} side={side} sideOffset={6}>
        <BaseTooltip.Popup className={popup}>{children}</BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <BaseTooltip.Provider closeDelay={0} delay={300}>
      {children}
    </BaseTooltip.Provider>
  );
}

export function Tooltip({
  children,
  keys,
  label,
  side = 'bottom',
}: {
  children: ReactElement;
  keys?: readonly string[];
  label: ReactNode;
  side?: Side;
}) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} />
      <Popup side={side}>
        <Label keys={keys} label={label} />
      </Popup>
    </BaseTooltip.Root>
  );
}

export type TooltipHandle<Payload> = BaseTooltip.Handle<Payload>;

export const createTooltipHandle = BaseTooltip.createHandle;

export const TooltipTrigger = BaseTooltip.Trigger;

export function SharedTooltip<Payload>({
  children,
  handle,
  side = 'top',
}: {
  children: (payload: Payload) => ReactNode;
  handle: TooltipHandle<Payload>;
  side?: Side;
}) {
  return (
    <BaseTooltip.Root handle={handle}>
      {({ payload }) =>
        payload === undefined ? null : <Popup side={side}>{children(payload)}</Popup>
      }
    </BaseTooltip.Root>
  );
}
