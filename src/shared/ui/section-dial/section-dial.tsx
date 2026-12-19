import { useLocation, useNavigate } from '@tanstack/react-router';
import type { ComponentType, PointerEvent, SVGProps } from 'react';
import { useId, useRef, useState } from 'react';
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

const tap = 4;
const hold = 350;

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
    transitionProperty: 'background-color, color, filter',
    transitionTimingFunction: 'out',
    whiteSpace: 'nowrap',
  },
  variants: {
    lit: {
      false: {},
      neutral: { bg: 'bg.neutral.soft', color: 'text.neutral.strong' },
      tinted: { bg: 'bg.scheme.deep', color: 'text.on.scheme.deep' },
    },
    pill: {
      false: {},
      true: {
        '&:hover:not([data-open] *)': { filter: '[brightness(1.08)]' },
        borderRadius: 'control',
        cornerShape: 'round',
        cursor: 'pointer',
      },
    },
  },
});

const styles = {
  dial: css({
    '&[data-open]': { viewTransitionName: 'none' },
    display: 'inline-flex',
    position: 'relative',
    textStyle: 'nav.section',
    touchAction: 'none',
    userSelect: 'none',
    viewTransitionName: 'site-section',
  }),
  icon: css({ flex: 'none', height: 'icon', width: 'icon' }),
  list: css({
    _motionReduce: { transitionDuration: 'instant' },
    '[data-dial]:not([data-open]) &': {
      opacity: 'hidden',
      pointerEvents: 'none',
      transform: 'scale(0.96)',
      visibility: 'hidden',
    },
    backdropBlur: 'glass',
    backdropFilter: 'auto',
    bg: 'bg.glass',
    borderRadius: 'panel',
    boxShadow: 'popup',
    cornerShape: 'squircle',
    display: 'flex',
    flexDirection: 'column',
    insetBlockStart: 'dial.drop',
    insetInlineStart: '-xs',
    minWidth: '[calc(100% + 2 * var(--spacing-xs))]',
    padding: 'xs',
    position: 'absolute',
    transformOrigin: 'top left',
    transitionDuration: 'fast',
    transitionProperty: 'opacity, transform, visibility',
    transitionTimingFunction: 'out',
    zIndex: 'popup',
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
  if (seen !== current) {
    setSeen(current);
    setShown(current);
    setLit(current);
  }
  const section = sections[shown] ?? sections[0];
  const combo = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLSpanElement>(null);
  const press = useRef<{
    hit: number | undefined;
    moved: boolean;
    opened: boolean;
    t: number;
    y: number;
  }>(undefined);

  const close = () => {
    setOpen(false);
    setLit(shown);
  };
  const expand = () => {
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
  const rows = () => [...(list.current?.children ?? [])];
  const under = (event: PointerEvent) => {
    const path = event.nativeEvent.composedPath();
    const index = rows().findIndex((row) => path.includes(row));
    return index === -1 ? undefined : index;
  };
  const pick = (event: PointerEvent) => {
    const bounds = list.current?.getBoundingClientRect();
    if (!bounds || event.clientX < bounds.left || event.clientX > bounds.right) {
      return undefined;
    }
    const index = rows().findIndex((row) => {
      const rect = row.getBoundingClientRect();
      return event.clientY >= rect.top && event.clientY < rect.bottom;
    });
    return index === -1 ? undefined : index;
  };

  if (!section) {
    return null;
  }

  return (
    <span
      className={styles.dial}
      data-dial=""
      data-open={open ? '' : undefined}
      onLostPointerCapture={() => {
        press.current = undefined;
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
        } else if (held && Math.abs(event.clientY - held.y) > tap) {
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
        if (!held || (held.opened && !held.moved && performance.now() - held.t < hold)) {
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
      <span
        aria-activedescendant={open ? `${id}-${String(lit)}` : undefined}
        aria-controls={`${id}-list`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={m.nav_section_dial({ label: section.label() })}
        className={item({ lit: section.hue === undefined ? 'neutral' : 'tinted', pill: true })}
        data-scheme={section.hue ?? 'neutral'}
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
      <span aria-hidden={!open} className={styles.list} id={`${id}-list`} ref={list} role="listbox">
        {sections.map((each, index) => (
          <span
            aria-selected={index === lit}
            className={item({
              lit: index === lit ? (each.hue === undefined ? 'neutral' : 'tinted') : false,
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
  );
}
