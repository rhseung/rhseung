import { useNavigate } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { css, cva } from 'styled-system/css';
import ChevronsUpDownIcon from '~icons/keyline-icons/chevrons-up-down';
import { m } from '@/shared/i18n';
import type { NavSection } from './nav-section';

const settle = 450;
const reach = 24;
const cooldown = 140;

const pill = cva({
  base: {
    _focusVisible: { outline: '2px solid {colors.bg.scheme.solid}', outlineOffset: 'focus' },
    _motionReduce: { transitionDuration: 'instant' },
    alignItems: 'center',
    borderRadius: 'full',
    cornerShape: 'round',
    cursor: 'ns-resize',
    display: 'inline-flex',
    height: 'control',
    outline: 'none',
    paddingInlineEnd: 'control.inline.tiny',
    paddingInlineStart: 'control.inline.tiny',
    stateLayer: 'base',
    textStyle: 'nav.section',
    touchAction: 'none',
    transitionDuration: 'slow',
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

const ghost = cva({
  base: {
    _motionReduce: { transitionDuration: 'instant' },
    '[data-dial]:is(:hover, :focus-within, [data-turning]) > &': {
      opacity: 'ghost',
      transform: 'none',
    },
    '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    bg: 'bg.scheme.soft',
    borderRadius: 'full',
    color: 'text.on.scheme.soft',
    cornerShape: 'round',
    display: 'inline-flex',
    gap: 'xs',
    height: 'control.tiny',
    insetInlineStart: 'none',
    opacity: 'hidden',
    paddingInline: 'control.inline.tiny',
    pointerEvents: 'none',
    position: 'absolute',
    textStyle: 'body.b3',
    transitionDuration: 'normal',
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: 'settle',
    whiteSpace: 'nowrap',
  },
  variants: {
    side: {
      after: {
        insetBlockStart: 'dial.peek',
        transform: 'translateY(-6px) scale(.92)',
        transformOrigin: 'left top',
      },
      before: {
        insetBlockEnd: 'dial.peek',
        transform: 'translateY(6px) scale(.92)',
        transformOrigin: 'left bottom',
      },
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
  item: css({ alignItems: 'center', display: 'flex', gap: 'sm', height: 'control' }),
  sizer: css({ alignItems: 'center', display: 'flex', gap: 'sm', visibility: 'hidden' }),
  track: css({
    _motionReduce: { transitionDuration: 'instant' },
    alignItems: 'flex-start',
    display: 'flex',
    flexDirection: 'column',
    insetBlockStart: 'none',
    insetInlineStart: 'none',
    position: 'absolute',
    transitionDuration: 'slow',
    transitionProperty: 'transform',
    transitionTimingFunction: 'spring',
  }),
  window: css({
    _motionReduce: { transitionDuration: 'instant' },
    '&[data-measured]': {
      transitionDuration: 'slow',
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

export function SectionDial({ active, sections }: { active: NavSection; sections: NavSection[] }) {
  const navigate = useNavigate();
  const current = Math.max(
    0,
    sections.findIndex((section) => section.id === active.id),
  );
  const [pending, setPending] = useState<number>();
  const [widths, setWidths] = useState<number[]>();
  const at = pending ?? current;
  const shown = sections[at] ?? active;
  const button = useRef<HTMLButtonElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const state = useRef<{
    acc: number;
    at: number;
    current: number;
    drag?: number | undefined;
    last: number;
    moved: boolean;
  }>({
    acc: 0,
    at,
    current,
    last: -Infinity,
    moved: false,
  });
  useLayoutEffect(() => {
    state.current.at = at;
    state.current.current = current;
  }, [at, current]);

  const count = sections.length;
  const commit = (to: number) => {
    clearTimeout(timer.current);
    const target = sections[to];
    if (!target || to === state.current.current) {
      setPending(undefined);
      return;
    }
    void navigate({ to: target.path }).then(() => setPending(undefined));
  };
  const step = (by: number) => {
    const next = (((state.current.at + by) % count) + count) % count;
    state.current.at = next;
    setPending(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(next), settle);
  };
  const stepRef = useRef(step);
  useLayoutEffect(() => {
    stepRef.current = step;
  });

  useLayoutEffect(() => {
    const items = track.current?.children;
    if (items) {
      setWidths([...items].map((item) => item.getBoundingClientRect().width));
    }
  }, [sections]);

  useEffect(() => {
    const element = button.current;
    if (!element) {
      return;
    }
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      state.current.acc += event.deltaY;
      if (
        Math.abs(state.current.acc) >= reach &&
        event.timeStamp - state.current.last >= cooldown
      ) {
        stepRef.current(Math.sign(state.current.acc));
        state.current.acc = 0;
        state.current.last = event.timeStamp;
      }
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const before = sections[(at - 1 + count) % count];
  const after = sections[(at + 1) % count];
  return (
    <span
      className={styles.dial}
      data-dial=""
      data-turning={pending === undefined ? undefined : ''}
    >
      {before ? (
        <span
          aria-hidden
          className={ghost({ side: 'before' })}
          data-scheme={before.hue ?? 'neutral'}
        >
          <Face section={before} />
        </span>
      ) : null}
      <button
        aria-label={m.nav_section_dial({ label: shown.label() })}
        className={pill({ tinted: shown.hue !== undefined })}
        data-scheme={shown.hue ?? 'neutral'}
        onClick={() => {
          if (!state.current.moved) {
            step(1);
          }
          state.current.moved = false;
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            step(event.key === 'ArrowUp' ? -1 : 1);
          } else if (event.key === 'Enter' && pending !== undefined) {
            event.preventDefault();
            commit(pending);
          }
        }}
        onPointerDown={(event) => {
          state.current.drag = event.clientY;
          state.current.moved = false;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = state.current.drag;
          if (start !== undefined && Math.abs(start - event.clientY) >= 20) {
            step(Math.sign(start - event.clientY));
            state.current.drag = event.clientY;
            state.current.moved = true;
          }
        }}
        onPointerUp={() => {
          state.current.drag = undefined;
        }}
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
            ref={track}
            style={{ transform: `translateY(calc(var(--sizes-control) * ${String(-at)}))` }}
          >
            {sections.map((section) => (
              <span className={styles.item} key={section.id}>
                <Face section={section} />
              </span>
            ))}
          </span>
        </span>
        <ChevronsUpDownIcon aria-hidden className={styles.chevron} />
      </button>
      {after ? (
        <span aria-hidden className={ghost({ side: 'after' })} data-scheme={after.hue ?? 'neutral'}>
          <Face section={after} />
        </span>
      ) : null}
    </span>
  );
}
