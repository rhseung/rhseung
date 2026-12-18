import { useNavigate } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { css, cva } from 'styled-system/css';
import ChevronsUpDownIcon from '~icons/keyline-icons/chevrons-up-down';
import { m } from '@/shared/i18n';
import type { TransitionType } from '@/shared/lib/transition';
import type { NavSection } from './nav-section';

const settle = 450;
const tap = 4;

const pill = cva({
  base: {
    _active: { cursor: 'grabbing' },
    _focusVisible: { outline: '2px solid {colors.bg.scheme.solid}', outlineOffset: 'focus' },
    _motionReduce: { transitionDuration: 'instant' },
    alignItems: 'center',
    borderRadius: 'full',
    cornerShape: 'round',
    cursor: 'grab',
    display: 'inline-flex',
    height: 'control',
    outline: 'none',
    paddingInlineEnd: 'control.inline.tiny',
    paddingInlineStart: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'nav.section',
    touchAction: 'none',
    transitionDuration: 'roll',
    transitionProperty: 'background-color, color',
    transitionTimingFunction: 'settle',
    userSelect: 'none',
    viewTransitionName: 'site-section',
    whiteSpace: 'nowrap',
  },
  variants: {
    tinted: {
      false: { bg: 'bg.neutral.soft', color: 'text.neutral.strong' },
      true: { bg: 'bg.scheme.deep', color: 'text.on.scheme.deep', stateLayer: 'solid' },
    },
  },
});

const styles = {
  chevron: css({
    _motionReduce: { transitionDuration: 'instant' },
    '[data-dial]:is(:hover, :focus-within, [data-turning]) &': {
      marginInlineStart: 'xs',
      opacity: 'visible',
      width: 'icon.tiny',
    },
    flex: 'none',
    height: 'icon.tiny',
    opacity: 'hidden',
    transitionDuration: 'normal',
    transitionProperty: 'width, opacity, margin',
    transitionTimingFunction: 'settle',
    width: 'zero',
  }),
  dial: css({ display: 'inline-flex', position: 'relative' }),
  icon: css({ flex: 'none', height: 'icon', width: 'icon' }),
  item: css({
    _motionReduce: { transitionDuration: 'instant' },
    '&:not([data-current])': { opacity: 'hidden' },
    alignItems: 'center',
    display: 'flex',
    gap: 'sm',
    height: 'control',
    transitionDuration: 'normal',
    transitionProperty: 'opacity',
    transitionTimingFunction: 'out',
  }),
  sizer: css({ alignItems: 'center', display: 'flex', gap: 'sm', visibility: 'hidden' }),
  track: css({
    _motionReduce: { transitionDuration: 'instant' },
    '&[data-snap], &[data-snap] > *': { transitionDuration: 'instant' },
    alignItems: 'flex-start',
    display: 'flex',
    flexDirection: 'column',
    insetBlockStart: 'none',
    insetInlineStart: 'none',
    position: 'absolute',
    transitionDuration: 'roll',
    transitionProperty: 'transform',
    transitionTimingFunction: 'settle',
  }),
  window: css({
    _motionReduce: { transitionDuration: 'instant' },
    '&[data-measured]': {
      transitionDuration: 'roll',
      transitionProperty: 'width',
      transitionTimingFunction: 'settle',
    },
    display: 'flex',
    height: 'control',
    overflow: 'hidden',
    position: 'relative',
  }),
};

function Face({ section }: { section: NavSection }) {
  return (
    <>
      <section.icon aria-hidden className={styles.icon} />
      {section.label()}
    </>
  );
}

const copies = 5;

function wrap(value: number, count: number) {
  return ((value % count) + count) % count;
}

export function SectionDial({ active, sections }: { active: NavSection; sections: NavSection[] }) {
  const navigate = useNavigate();
  const count = sections.length;
  const middle = Math.floor(copies / 2) * count;
  const current = Math.max(
    0,
    sections.findIndex((section) => section.id === active.id),
  );
  const [pos, setPos] = useState(middle + current);
  const [seen, setSeen] = useState(current);
  const [turning, setTurning] = useState(false);
  const [snap, setSnap] = useState(false);
  const [widths, setWidths] = useState<number[]>();
  const [drag, setDrag] = useState<{ dy: number; height: number; pos: number; y: number }>();
  if (seen !== current) {
    setSeen(current);
    if (!turning) {
      const away =
        wrap(current - wrap(pos, count) + Math.floor(count / 2), count) - Math.floor(count / 2);
      setPos(pos + away);
    }
  }
  const near = drag ? drag.pos + Math.round(drag.dy / drag.height) : pos;
  const at = wrap(near, count);
  const shown = sections[at] ?? active;
  const button = useRef<HTMLButtonElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false);
  const state = useRef({ current, direction: 1, pos });
  useLayoutEffect(() => {
    state.current.pos = pos;
    state.current.current = current;
  }, [pos, current]);
  useLayoutEffect(() => {
    if (snap) {
      const frame = requestAnimationFrame(() => setSnap(false));
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [snap]);

  const commit = (to: number) => {
    clearTimeout(timer.current);
    const target = sections[to];
    if (!target || to === state.current.current) {
      setTurning(false);
      return;
    }
    const types: TransitionType[] = [state.current.direction < 0 ? 'up' : 'down'];
    void navigate({ to: target.path, viewTransition: { types } }).then(() => setTurning(false));
  };
  const land = (next: number, direction: number) => {
    state.current.direction = direction;
    state.current.pos = next;
    setPos(next);
    setTurning(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(wrap(next, count)), settle);
  };
  const step = (by: number) => land(state.current.pos + by, by);
  const release = (tapped: boolean) => {
    if (!drag || !held.current) {
      return;
    }
    held.current = false;
    setDrag(undefined);
    if (Math.abs(drag.dy) >= tap) {
      land(near, Math.sign(drag.dy));
    } else if (tapped) {
      step(1);
    }
  };

  useLayoutEffect(() => {
    const items = track.current?.children;
    if (items) {
      setWidths([...items].slice(0, count).map((item) => item.getBoundingClientRect().width));
    }
  }, [count, sections]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <span className={styles.dial} data-dial="" data-turning={turning ? '' : undefined}>
      <button
        aria-label={m.nav_section_dial({ label: shown.label() })}
        className={pill({ tinted: shown.hue !== undefined })}
        data-scheme={shown.hue ?? 'neutral'}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            step(event.key === 'ArrowUp' ? -1 : 1);
          } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (turning) {
              commit(at);
            } else {
              step(1);
            }
          }
        }}
        onLostPointerCapture={() => release(false)}
        onPointerCancel={() => release(false)}
        onPointerDown={(event) => {
          if (event.button !== 0) {
            return;
          }
          clearTimeout(timer.current);
          event.currentTarget.setPointerCapture(event.pointerId);
          held.current = true;
          setDrag({
            dy: 0,
            height: event.currentTarget.getBoundingClientRect().height,
            pos: state.current.pos,
            y: event.clientY,
          });
        }}
        onPointerMove={(event) => {
          if (!drag) {
            return;
          }
          if (event.buttons === 0) {
            release(false);
          } else {
            setDrag({ ...drag, dy: drag.y - event.clientY });
          }
        }}
        onPointerUp={() => release(true)}
        ref={button}
        type="button"
      >
        <span
          className={styles.window}
          data-measured={widths ? '' : undefined}
          style={widths ? { width: widths[at] } : undefined}
        >
          {widths ? null : (
            <span aria-hidden className={styles.sizer}>
              <Face section={shown} />
            </span>
          )}
          <span
            aria-hidden
            className={styles.track}
            data-snap={snap || drag ? '' : undefined}
            onTransitionEnd={(event) => {
              if (
                event.target === event.currentTarget &&
                event.propertyName === 'transform' &&
                !drag &&
                (pos < middle || pos >= middle + count)
              ) {
                setSnap(true);
                setPos(middle + wrap(pos, count));
              }
            }}
            ref={track}
            style={{
              transform: `translateY(calc(var(--sizes-control) * ${String(-(drag?.pos ?? pos))} - ${String(drag?.dy ?? 0)}px))`,
            }}
          >
            {Array.from({ length: copies * count }, (_, index) => {
              const section = sections[index % count];
              return section ? (
                <span
                  className={styles.item}
                  data-current={index === near ? '' : undefined}
                  key={index}
                >
                  <Face section={section} />
                </span>
              ) : null;
            })}
          </span>
        </span>
        <ChevronsUpDownIcon aria-hidden className={styles.chevron} />
      </button>
    </span>
  );
}
