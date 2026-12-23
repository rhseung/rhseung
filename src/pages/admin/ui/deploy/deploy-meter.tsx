import { css, cva } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { Spinner } from '@/shared/ui/pending';
import { clock, fillRatio } from '../../model/deploy';
import type { DeployPhase } from './use-deploy-progress';
import { useNow } from './use-deploy-progress';

const meter = cva({
  base: {
    '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    bgColor: 'bg.neutral.soft',
    bgImage: 'linear-gradient({colors.bg.progress}, {colors.bg.progress})',
    bgRepeat: 'no-repeat',
    borderRadius: 'full',
    color: 'text.neutral.strong',
    cornerShape: 'round',
    display: 'inline-flex',
    fontVariantNumeric: 'tabular-nums',
    gap: 'control.gap',
    justifyContent: 'center',
    whiteSpace: 'nowrap',
  },
  variants: {
    size: {
      base: { height: 'control', textStyle: 'control.base', width: 'full' },
      tiny: {
        height: 'control.tiny',
        paddingInline: 'control.inline.tiny',
        textStyle: 'control.tiny',
      },
    },
  },
});

const subtle = css({ color: 'text.neutral.subtle' });

export type RunningPhase = Extract<DeployPhase, { kind: 'active' | 'waiting' }>;

export function isRunning(phase: DeployPhase): phase is RunningPhase {
  return phase.kind === 'active' || phase.kind === 'waiting';
}

export function DeployMeter({ phase, size }: { phase: RunningPhase; size: 'base' | 'tiny' }) {
  const now = useNow(true);
  const elapsed = now - (phase.kind === 'active' ? phase.build.created : phase.since);
  const expected = phase.kind === 'active' ? phase.expected : null;
  const percent = fillRatio(elapsed, expected) * 100;
  return (
    <span
      aria-label={m.admin_deploy_running()}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(percent)}
      className={meter({ size })}
      role="progressbar"
      style={{ backgroundSize: `${String(percent)}% 100%` }}
    >
      <Spinner />
      <span>
        {clock(elapsed)}
        {expected === null || size === 'tiny' ? null : (
          <span className={subtle}> / {clock(expected)}</span>
        )}
      </span>
    </span>
  );
}
