import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import type { CSSProperties, ReactNode } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { css, cva } from 'styled-system/css';

const slide = {
  _motionReduce: { transitionDuration: 'instant' },
  transitionDuration: 'normal',
  transitionTimingFunction: 'out',
} as const;

const group = cva({
  base: {
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    cornerShape: 'round',
    display: 'inline-flex',
    gap: 'segment.gap',
    maxWidth: 'full',
    overflowX: 'auto',
    padding: 'segment.inset',
    position: 'relative',
    scrollbarWidth: 'none',
  },
  variants: {
    bleed: {
      false: {},
      true: {
        smDown: {
          '--segment-block': '6px',
          '--segment-inline': '24px',
          bg: 'transparent',
          borderRadius: 'none',
          marginInline: '-page.side',
          maskImage:
            '[linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 48px), transparent)]',
          maxWidth: '[calc(100% + 2 * token(spacing.page.side))]',
          paddingBlock: 'var(--segment-block)',
          paddingInline: 'var(--segment-inline)',
          scrollPaddingInline: 'xxl',
        },
      },
    },
  },
});

const thumb = css({
  ...slide,
  '[data-still] > &': { transitionDuration: 'instant' },
  bg: 'bg.segment',
  borderRadius: 'full',
  boxShadow: 'segment',
  cornerShape: 'round',
  insetBlock: 'var(--segment-block, token(spacing.segment.inset))',
  insetInlineStart: 'var(--segment-left)',
  pointerEvents: 'none',
  position: 'absolute',
  transitionProperty: 'inset-inline-start, width',
  width: 'var(--segment-width)',
});

const ink = css({
  ...slide,
  '[data-still] > &': { transitionDuration: 'instant' },
  clipPath:
    'inset(0 calc(100% - var(--segment-left) - var(--segment-width)) 0 var(--segment-left) round 9999px)',
  display: 'flex',
  gap: 'segment.gap',
  insetBlock: 'none',
  insetInlineStart: 'none',
  paddingBlock: 'var(--segment-block, token(spacing.segment.inset))',
  paddingInline: 'var(--segment-inline, token(spacing.segment.inset))',
  pointerEvents: 'none',
  position: 'absolute',
  transitionProperty: 'clip-path',
  width: 'max',
});

const segment = cva({
  base: {
    _focusVisible: { color: 'text.neutral.strong', zIndex: 'raised' },
    _hover: { color: 'text.neutral.strong' },
    alignItems: 'center',
    bg: 'transparent',
    borderRadius: 'full',
    borderWidth: 'none',
    color: 'text.neutral',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    flex: 'none',
    gap: 'control.gap',
    height: 'control.tiny',
    paddingInline: 'segment.inline',
    position: 'relative',
    textStyle: 'control.base',
    whiteSpace: 'nowrap',
  },
  variants: {
    bleed: {
      false: {},
      true: {
        smDown: {
          _after: {
            content: '""',
            insetBlock: '-chip.inset',
            insetInline: 'none',
            position: 'absolute',
          },
          height: 'control',
        },
      },
    },
    tone: {
      ink: { color: 'text.neutral.strong' },
      pressed: { bg: 'bg.segment', boxShadow: 'segment', color: 'text.neutral.strong' },
      rest: {},
    },
  },
});

export interface SegmentedItem<Value extends string> {
  label: ReactNode;
  value: Value;
}

export interface SegmentedProps<Value extends string> {
  'aria-label': string;
  bleed?: boolean;
  items: readonly SegmentedItem<Value>[];
  onValueChange: (value: Value) => void;
  value: Value;
}

type SpanStyle = CSSProperties & Record<'--segment-left' | '--segment-width', string>;

interface Span {
  left: number;
  width: number;
}

function useSpan(root: React.RefObject<HTMLDivElement | null>, value: string) {
  const [span, setSpan] = useState<Span>();
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) {
      return undefined;
    }
    const measure = () => {
      const pressed = element.querySelector<HTMLElement>('[aria-pressed="true"]');
      setSpan(pressed ? { left: pressed.offsetLeft, width: pressed.offsetWidth } : undefined);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [root, value]);
  return span;
}

export function Segmented<Value extends string>({
  bleed = false,
  items,
  onValueChange,
  value,
  ...props
}: SegmentedProps<Value>) {
  const root = useRef<HTMLDivElement>(null);
  const span = useSpan(root, value);
  const [still, setStill] = useState(true);
  useLayoutEffect(() => {
    if (span && still) {
      const frame = requestAnimationFrame(() => setStill(false));
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [span, still]);
  const style: SpanStyle | undefined = span
    ? {
        '--segment-left': `${String(span.left)}px`,
        '--segment-width': `${String(span.width)}px`,
      }
    : undefined;
  return (
    <ToggleGroup<Value>
      {...props}
      className={group({ bleed })}
      data-still={still ? '' : undefined}
      onValueChange={([picked]) => picked !== undefined && onValueChange(picked)}
      ref={root}
      style={style}
      value={[value]}
    >
      {span ? <span aria-hidden className={thumb} /> : null}
      {items.map((item) => (
        <Toggle<Value>
          className={(state) =>
            segment({ bleed, tone: state.pressed && !span ? 'pressed' : 'rest' })
          }
          key={item.value}
          value={item.value}
        >
          {item.label}
        </Toggle>
      ))}
      {span ? (
        <span aria-hidden className={ink}>
          {items.map((item) => (
            <span className={segment({ bleed, tone: 'ink' })} key={item.value}>
              {item.label}
            </span>
          ))}
        </span>
      ) : null}
    </ToggleGroup>
  );
}
