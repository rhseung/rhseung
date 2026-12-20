import type { ReactNode } from 'react';
import { css, cx } from 'styled-system/css';
import CircleAlertIcon from '~icons/keyline-icons/circle-alert';
import CircleCheckIcon from '~icons/keyline-icons/circle-check';
import CloudUploadIcon from '~icons/keyline-icons/cloud-upload';
import RocketIcon from '~icons/keyline-icons/rocket';
import { m } from '@/shared/i18n';
import { Button, IconButton } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/pending';
import { buildStage, clock, fillRatio } from '../model/deploy';
import type { DeployState } from '../model/rows';
import type { DeployPhase } from './use-deploy-progress';
import { useDeployProgress, useNow } from './use-deploy-progress';

const icon = { flex: 'none', height: 'icon', width: 'icon' } as const;

const styles = {
  bar: css({
    alignItems: 'center',
    bg: 'bg.card',
    borderRadius: 'lg',
    display: 'flex',
    gap: 'stack',
    justifyContent: 'space-between',
    minHeight: '[calc(token(sizes.control) + 2 * token(spacing.stack))]',
    paddingBlock: 'stack',
    paddingInline: 'md',
  }),
  count: css({ color: 'text.neutral.subtle', fontVariantNumeric: 'tabular-nums' }),
  failed: css({ ...icon, color: 'text.danger' }),
  filling: css({
    bgImage: 'linear-gradient({colors.bg.progress}, {colors.bg.progress})',
    bgRepeat: 'no-repeat',
  }),
  icon: css({ ...icon, color: 'text.neutral' }),
  label: css({ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }),
  log: css({ color: 'text.neutral', textDecoration: 'underline', textStyle: 'meta.c1' }),
  narrow: css({ display: 'contents', hideFrom: 'sm' }),
  note: css({
    color: 'text.neutral',
    fontVariantNumeric: 'tabular-nums',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  side: css({ alignItems: 'center', display: 'flex', flex: 'none', gap: 'md' }),
  state: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'stack',
    minWidth: 'zero',
    textStyle: 'body.b2',
  }),
  subtle: css({ color: 'text.neutral.subtle' }),
  succeeded: css({ ...icon, color: 'text.success' }),
  wide: css({ display: 'contents', hideBelow: 'sm' }),
};

interface View {
  action?: 'deploy' | 'redeploy';
  icon: ReactNode;
  label: ReactNode;
  note?: ReactNode;
  progress?: number;
}

function idleView(deploy: DeployState): View {
  const clean = deploy.pending === 0;
  const Icon = clean ? CircleCheckIcon : CloudUploadIcon;
  return {
    action: 'deploy',
    icon: <Icon aria-hidden className={styles.icon} />,
    label: clean ? (
      m.admin_deploy_clean()
    ) : (
      <>
        {m.admin_deploy_pending()} <span className={styles.count}>{deploy.pending}</span>
      </>
    ),
    note: deploy.ready ? undefined : m.admin_deploy_unavailable(),
  };
}

function runningView(stage: 'building' | 'preparing', elapsed: number, expected: null | number) {
  return {
    icon: <Spinner className={styles.icon} />,
    label: stage === 'building' ? m.admin_deploy_building() : m.admin_deploy_preparing(),
    note: (
      <>
        {clock(elapsed)}
        {expected === null ? null : (
          <span className={styles.subtle}>
            {' / '}
            {m.admin_deploy_expected({ duration: clock(expected) })}
          </span>
        )}
      </>
    ),
    progress: fillRatio(elapsed, expected),
  } satisfies View;
}

function phaseView(phase: DeployPhase, deploy: DeployState, now: number): View {
  const failed = <CircleAlertIcon aria-hidden className={styles.failed} />;
  switch (phase.kind) {
    case 'active':
      return runningView(
        buildStage(phase.build) === 'building' ? 'building' : 'preparing',
        now - phase.build.created,
        phase.expected,
      );
    case 'waiting':
      return runningView('preparing', now - phase.since, null);
    case 'succeeded':
      return {
        action: 'deploy',
        icon: <CircleCheckIcon aria-hidden className={styles.succeeded} />,
        label: m.admin_deploy_done(),
        note: (
          <span className={styles.subtle}>
            {m.admin_deploy_took({
              duration: clock((phase.build.stopped ?? now) - phase.build.created),
            })}
          </span>
        ),
      };
    case 'failed':
      return {
        action: 'redeploy',
        icon: failed,
        label: m.admin_deploy_build_failed(),
        note: (
          <a className={styles.log} href={phase.build.log} rel="noreferrer" target="_blank">
            {m.admin_deploy_log()}
          </a>
        ),
      };
    case 'unstarted':
      return { action: 'redeploy', icon: failed, label: m.admin_deploy_failed() };
    case 'untracked':
      return { ...idleView(deploy), note: m.admin_deploy_started() };
    case 'idle':
    case 'requesting':
      return idleView(deploy);
  }
}

export function DeployBar({ deploy }: { deploy: DeployState }) {
  const { deploy: start, phase } = useDeployProgress(deploy.tracked);
  const now = useNow(phase.kind === 'active' || phase.kind === 'waiting');
  const view = phaseView(phase, deploy, now);
  const fill = view.progress === undefined ? undefined : `${String(view.progress * 100)}%`;
  const label = view.action === 'redeploy' ? m.admin_redeploy() : m.admin_deploy();
  const disabled = !deploy.ready || phase.kind === 'untracked';
  return (
    <div
      className={cx(styles.bar, fill ? styles.filling : undefined)}
      style={fill ? { backgroundSize: `${fill} 100%` } : undefined}
    >
      <span className={styles.state}>
        {view.icon}
        <span className={styles.label}>{view.label}</span>
      </span>
      <span className={styles.side}>
        {view.note ? (
          <span className={styles.note} role="status">
            {view.note}
          </span>
        ) : null}
        {view.action ? (
          <>
            <span className={styles.wide}>
              <Button
                disabled={disabled}
                onClick={start}
                pending={phase.kind === 'requesting'}
                variant="solid"
              >
                <RocketIcon aria-hidden />
                {label}
              </Button>
            </span>
            <span className={styles.narrow}>
              <IconButton
                aria-label={label}
                disabled={disabled || phase.kind === 'requesting'}
                onClick={start}
                variant="solid"
              >
                <RocketIcon aria-hidden />
              </IconButton>
            </span>
          </>
        ) : null}
      </span>
    </div>
  );
}
