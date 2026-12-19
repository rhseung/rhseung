import { css, cva } from 'styled-system/css';
import CircleHalfIcon from '~icons/keyline-icons/circle-half';
import MoonIcon from '~icons/keyline-icons/moon';
import SunIcon from '~icons/keyline-icons/sun';
import { m } from '@/shared/i18n';
import type { ThemeMode } from '@/shared/lib/theme';
import { cycleThemeMode, nextThemeMode, useThemeMode } from '@/shared/lib/theme';
import { IconButton } from '@/shared/ui/button';
import { Tooltip } from '@/shared/ui/tooltip';

const modes = [
  { icon: SunIcon, id: 'light' },
  { icon: MoonIcon, id: 'dark' },
  { icon: CircleHalfIcon, id: 'system' },
] as const;

const labels: Record<ThemeMode, () => string> = {
  dark: m.theme_dark,
  light: m.theme_light,
  system: m.theme_system,
};

const glyph = cva({
  base: {
    gridArea: '1 / 1',
    transitionDuration: 'slow',
    transitionProperty: 'transform, opacity',
    transitionTimingFunction: 'spring',
  },
  compoundVariants: [
    { css: { transform: 'rotate(90deg) scale(.4)' }, mode: 'light', shown: false },
    { css: { transform: 'rotate(-90deg) scale(.4)' }, mode: 'dark', shown: false },
    { css: { transform: 'rotate(180deg) scale(.4)' }, mode: 'system', shown: false },
  ],
  variants: {
    mode: { dark: {}, light: {}, system: {} },
    shown: { false: { opacity: 'hidden' }, true: {} },
  },
});

export function ThemeToggle() {
  const mode = useThemeMode();
  const next = nextThemeMode[mode];
  return (
    <Tooltip label={m.theme_current({ current: labels[mode]() })}>
      <IconButton
        aria-label={m.theme_toggle({ current: labels[mode](), next: labels[next]() })}
        onClick={cycleThemeMode}
      >
        <span aria-hidden className={css({ display: 'grid' })}>
          {modes.map(({ icon: Icon, id }) => (
            <Icon className={glyph({ mode: id, shown: mode === id })} key={id} />
          ))}
        </span>
      </IconButton>
    </Tooltip>
  );
}
