import { useLocation, useNavigate } from '@tanstack/react-router';
import type { ComponentType, CSSProperties, PointerEvent, SVGProps } from 'react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { css, cva } from 'styled-system/css';
import { m } from '@/shared/i18n';
import type { TransitionType } from '@/shared/lib/transition';
import type { Hue } from '@/shared/styles/palette';

export interface DialItem {
  hue?: Hue | undefined;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  id: string;
  label: () => string;
  path: string;
}

type DialStyle = CSSProperties &
  Record<'--dial-count', number> &
  Partial<Record<'--dial-width', string>>;

const tap = { mouse: 4, touch: 10 };
const hold = 350;

const motion = {
  _motionReduce: { transitionDuration: 'instant' },
  transitionDuration: 'roll',
  transitionTimingFunction: 'settle',
} as const;

const shell = cva({
  base: {
    ...motion,
    borderRadius: 'control',
    cornerShape: 'round',
    cursor: 'pointer',
    height: 'control',
    insetBlockStart: 'none',
    insetInlineStart: 'none',
    overflow: 'hidden',
    position: 'absolute',
    touchAction: 'none',
    transitionProperty: 'inset, width, height, border-radius, corner-shape, box-shadow',
    width: 'full',
    zIndex: 'popup',
  },
  variants: {
    open: {
      false: {},
      true: {
        borderRadius: 'panel',
        boxShadow: 'popup',
        cornerShape: 'squircle',
        height: '[calc(var(--dial-count) * var(--sizes-control) + 2 * var(--spacing-xs))]',
        insetBlockStart: '-xs',
        insetInlineStart: '-xs',
        width: 'var(--dial-width)',
      },
    },
  },
});

const glass = cva({
  base: {
    ...motion,
    backdropBlur: 'glass',
    backdropFilter: 'auto',
    bg: 'bg.glass',
    height: '[calc(var(--dial-count) * var(--sizes-control) + 2 * var(--spacing-xs))]',
    insetBlockStart: '-xs',
    insetInlineStart: '-xs',
    pointerEvents: 'none',
    position: 'absolute',
    transitionProperty: 'inset',
    width: '[var(--dial-width, calc(100% + 2 * var(--spacing-xs)))]',
  },
  variants: {
    open: { false: {}, true: { insetBlockStart: 'none', insetInlineStart: 'none' } },
  },
});

const item = cva({
  base: {
    _motionReduce: { transitionDuration: 'instant' },
    alignItems: 'center',
    borderRadius: 'field',
    color: 'text.neutral',
    display: 'flex',
    gap: 'sm',
    height: 'control',
    paddingInline: 'control.inline.tiny',
    transitionDuration: 'fast',
    transitionProperty: 'background-color, color',
    transitionTimingFunction: 'out',
    whiteSpace: 'nowrap',
  },
  variants: {
    lit: {
      false: {},
      neutral: { bg: 'bg.neutral.soft', color: 'text.neutral.strong' },
      tinted: { bg: 'bg.scheme.deep', color: 'text.on.scheme.deep' },
    },
  },
});

const styles = {
  combo: css({
    alignItems: 'center',
    color: 'transparent',
    display: 'flex',
    gap: 'sm',
    height: 'control',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    whiteSpace: 'nowrap',
  }),
  dial: css({
    '&:not([data-open]):has(:focus-visible) [data-shell]': {
      outline: '1px solid {colors.border.neutral.strong}',
      outlineOffset: 'ring',
    },
    '&[data-open]': { viewTransitionName: 'none' },
    display: 'inline-flex',
    position: 'relative',
    textStyle: 'nav.section',
    userSelect: 'none',
    viewTransitionName: 'site-section',
  }),
  icon: css({ flex: 'none', height: 'icon', width: 'icon' }),
  list: css({
    ...motion,
    '[data-dial]:not([data-open]) [data-shell]:hover &, [data-dial]:not([data-open]):has(:focus-visible) &':
      { filter: '[brightness(0.92)]' },
    '[data-dial][data-open] &': { width: 'full' },
    alignItems: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    insetBlockStart: 'none',
    insetInlineStart: 'none',
    padding: 'xs',
    position: 'absolute',
    transitionProperty: 'transform, width, filter',
    width: '[calc(100% + 2 * var(--spacing-xs))]',
  }),
};

function Face({ section }: { section: DialItem }) {
  return (
    <>
      <section.icon aria-hidden className={styles.icon} />
      {section.label()}
    </>
  );
}

export function SectionDial({ active, sections }: { active: string; sections: DialItem[] }) {
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const id = useId();
  const current = Math.max(
    0,
    sections.findIndex((section) => section.id === active),
  );
  const [shown, setShown] = useState(current);
  const [seen, setSeen] = useState(current);
  const [open, setOpen] = useState(false);
  const [lit, setLit] = useState(current);
  const [width, setWidth] = useState(0);
  if (seen !== current) {
    setSeen(current);
    setShown(current);
    setLit(current);
  }
  const at = open ? lit : shown;
  const section = sections[shown] ?? sections[0];
  const combo = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLSpanElement>(null);
  const press = useRef<{
    hit: number | undefined;
    moved: boolean;
    opened: boolean;
    t: number;
    touch: boolean;
    y: number;
  }>(undefined);

  const close = () => {
    setOpen(false);
    setLit(shown);
  };
  const measure = () => {
    const rows = [...(list.current?.children ?? [])];
    const pad = list.current ? Number.parseFloat(getComputedStyle(list.current).paddingLeft) : 0;
    const range = document.createRange();
    const widths = rows.map((row) => {
      range.selectNodeContents(row);
      const style = getComputedStyle(row);
      return (
        range.getBoundingClientRect().width +
        Number.parseFloat(style.paddingLeft) +
        Number.parseFloat(style.paddingRight)
      );
    });
    setWidth(Math.ceil(Math.max(...widths)) + pad * 2);
  };
  useLayoutEffect(() => {
    measure();
    void document.fonts.ready.then(measure);
  }, [sections]);
  const expand = () => {
    measure();
    setLit(shown);
    setOpen(true);
  };
  const select = (index: number) => {
    setOpen(false);
    setLit(index);
    setShown(index);
    const target = sections[index];
    if (target && (index !== current || target.path !== pathname)) {
      const types: TransitionType[] = [index < current ? 'up' : 'down'];
      void navigate({ href: target.path, viewTransition: { types } });
    }
  };
  const under = (event: PointerEvent) => {
    const path = event.nativeEvent.composedPath();
    const index = [...(list.current?.children ?? [])].findIndex((row) => path.includes(row));
    return index === -1 ? undefined : index;
  };
  const pick = (event: PointerEvent) => {
    const rows = [...(list.current?.children ?? [])];
    const bounds = list.current?.parentElement?.getBoundingClientRect();
    if (!bounds || event.clientX < bounds.left || event.clientX > bounds.right) {
      return undefined;
    }
    const index = rows.findIndex((row) => {
      const rect = row.getBoundingClientRect();
      return event.clientY >= rect.top && event.clientY < rect.bottom;
    });
    return index === -1 ? undefined : index;
  };

  const vars: DialStyle = {
    '--dial-count': sections.length,
    ...(width > 0 ? { '--dial-width': `${String(width)}px` } : null),
  };

  if (!section) {
    return null;
  }

  return (
    <span
      className={styles.dial}
      data-dial=""
      data-open={open ? '' : undefined}
      data-scheme={section.hue ?? 'neutral'}
      style={vars}
    >
      <span
        aria-activedescendant={open ? `${id}-${String(lit)}` : undefined}
        aria-controls={`${id}-list`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={m.nav_section_dial({ label: section.label() })}
        className={styles.combo}
        onBlur={close}
        onKeyDown={(event) => {
          const { key } = event;
          if (!open) {
            if (key === 'Enter' || key === ' ' || key === 'ArrowUp' || key === 'ArrowDown') {
              event.preventDefault();
              expand();
            }
            return;
          }
          if (key === 'ArrowUp' || key === 'ArrowDown') {
            event.preventDefault();
            setLit(Math.min(sections.length - 1, Math.max(0, lit + (key === 'ArrowUp' ? -1 : 1))));
          } else if (key === 'Enter' || key === ' ') {
            event.preventDefault();
            select(lit);
          } else if (key === 'Escape') {
            event.preventDefault();
            close();
          }
        }}
        ref={combo}
        role="combobox"
        tabIndex={0}
      >
        <Face section={section} />
      </span>
      <span
        className={shell({ open })}
        data-shell=""
        onLostPointerCapture={() => {
          press.current = undefined;
        }}
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        onPointerDown={(event) => {
          if (event.button !== 0) {
            return;
          }
          event.preventDefault();
          combo.current?.focus({ focusVisible: false, preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          press.current = {
            hit: open ? under(event) : undefined,
            moved: false,
            opened: !open,
            t: performance.now(),
            touch: event.pointerType !== 'mouse',
            y: event.clientY,
          };
          if (!open) {
            expand();
          }
        }}
        onPointerMove={(event) => {
          if (!open) {
            return;
          }
          const held = press.current;
          if (held && event.buttons === 0) {
            press.current = undefined;
          } else if (
            held &&
            Math.abs(event.clientY - held.y) > tap[held.touch ? 'touch' : 'mouse']
          ) {
            held.moved = true;
          }
          const index = pick(event);
          if (index !== undefined) {
            setLit(index);
          }
        }}
        onPointerUp={(event) => {
          const held = press.current;
          press.current = undefined;
          if (!held) {
            return;
          }
          const tapped = held.touch || performance.now() - held.t < hold;
          if (held.opened && !held.moved && tapped) {
            return;
          }
          const index = held.moved ? pick(event) : (held.hit ?? pick(event));
          if (index === undefined) {
            close();
          } else {
            select(index);
          }
        }}
      >
        <span aria-hidden className={glass({ open })} />
        <span
          aria-hidden={!open}
          className={styles.list}
          id={`${id}-list`}
          ref={list}
          role="listbox"
          style={{
            transform: open
              ? 'none'
              : `translate(calc(-1 * var(--spacing-xs)), calc(-1 * (var(--spacing-xs) + var(--sizes-control) * ${String(shown)})))`,
          }}
        >
          {sections.map((each, index) => (
            <span
              aria-selected={index === at}
              className={item({
                lit: index === at ? (each.hue === undefined ? 'neutral' : 'tinted') : false,
              })}
              data-scheme={each.hue ?? 'neutral'}
              id={`${id}-${String(index)}`}
              key={each.id}
              role="option"
            >
              <Face section={each} />
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
