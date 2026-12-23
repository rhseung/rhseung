import type { ReactNode } from 'react';
import { css } from 'styled-system/css';
import CircleAlertIcon from '~icons/keyline-icons/circle-alert';
import CircleCheckIcon from '~icons/keyline-icons/circle-check';
import RocketIcon from '~icons/keyline-icons/rocket';
import { m } from '@/shared/i18n';
import { Temporal } from '@/shared/lib/temporal';
import { Button } from '@/shared/ui/button';
import type { DeployState } from '../../model/deploy';
import { clock, deployedLabel } from '../../model/deploy';
import { DeployMeter, isRunning } from './deploy-meter';
import { useDeploy } from './deploy-provider';
import type { DeployPhase } from './use-deploy-progress';

const icon = { flex: 'none', height: 'icon', width: 'icon' } as const;

const styles = {
  action: css({ display: 'grid' }),
  count: css({ color: 'text.neutral.subtle', fontVariantNumeric: 'tabular-nums' }),
  facts: css({
    '& > dd': { color: 'text.neutral.strong', textAlign: 'end' },
    columnGap: 'stack',
    display: 'grid',
    fontVariantNumeric: 'tabular-nums',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    rowGap: 'control.gap',
    textStyle: 'list.note',
  }),
  failed: css({ ...icon, color: 'text.danger' }),
  log: css({
    color: 'text.neutral.strong',
    textDecorationColor: 'border.neutral.strong',
    textDecorationLine: 'underline',
    textUnderlineOffset: '3px',
  }),
  note: css({ textStyle: 'list.note' }),
  panel: css({
    bg: 'bg.card',
    borderRadius: 'panel',
    color: 'text.neutral',
    display: 'flex',
    flexDirection: 'column',
    gap: 'md',
    padding: 'detail.card',
  }),
  succeeded: css({ ...icon, color: 'text.success' }),
  title: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'control.gap',
    textStyle: 'headline.h6',
  }),
};

interface View {
  label: string;
  note?: ReactNode;
  retry?: boolean;
  title: ReactNode;
}

const failedIcon = <CircleAlertIcon aria-hidden className={styles.failed} />;

function pendingTitle(label: string, pending: number) {
  return (
    <span>
      {label}
      {pending > 0 ? <span className={styles.count}> {pending}</span> : null}
    </span>
  );
}

function viewOf(phase: DeployPhase, { pending, ready }: DeployState): View {
  switch (phase.kind) {
    case 'active':
    case 'waiting': {
      return {
        label: m.admin_deploy(),
        title: pendingTitle(m.admin_deploy_running(), pending),
      };
    }
    case 'failed': {
      return {
        label: m.admin_redeploy(),
        note: (
          <a className={styles.log} href={phase.build.log} rel="noreferrer" target="_blank">
            {m.admin_deploy_log()}
          </a>
        ),
        retry: true,
        title: (
          <>
            {failedIcon}
            {m.admin_deploy_build_failed()}
          </>
        ),
      };
    }
    case 'succeeded': {
      return {
        label: m.admin_deploy(),
        title: (
          <>
            <CircleCheckIcon aria-hidden className={styles.succeeded} />
            {m.admin_deploy_done()}
          </>
        ),
      };
    }
    case 'unstarted': {
      return {
        label: m.admin_redeploy(),
        retry: true,
        title: (
          <>
            {failedIcon}
            {m.admin_deploy_failed()}
          </>
        ),
      };
    }
    case 'idle':
    case 'requesting':
    case 'untracked': {
      const note =
        phase.kind === 'untracked'
          ? m.admin_deploy_started()
          : ready
            ? undefined
            : m.admin_deploy_unavailable();
      return {
        label: m.admin_deploy(),
        ...(note ? { note } : null),
        title:
          pending > 0 ? pendingTitle(m.admin_deploy_pending(), pending) : m.admin_deploy_clean(),
      };
    }
  }
}

export function DeployPanel({ state }: { state: DeployState }) {
  const { deploy, last, phase } = useDeploy();
  const view = viewOf(phase, state);
  const urgent = view.retry === true || (phase.kind !== 'succeeded' && state.pending > 0);
  return (
    <section className={styles.panel}>
      <h2 className={styles.title} role="status">
        {view.title}
      </h2>
      <dl className={styles.facts}>
        <dt>{m.admin_deploy_last()}</dt>
        <dd>{deployedLabel(Temporal.Instant.fromEpochMilliseconds(state.built))}</dd>
        {last === null ? null : (
          <>
            <dt>{m.admin_deploy_duration()}</dt>
            <dd>{clock(last)}</dd>
          </>
        )}
      </dl>
      {view.note ? <p className={styles.note}>{view.note}</p> : null}
      <div className={styles.action}>
        {isRunning(phase) ? (
          <DeployMeter phase={phase} size="base" />
        ) : (
          <Button
            disabled={!state.ready || phase.kind === 'untracked'}
            onClick={deploy}
            pending={phase.kind === 'requesting'}
            variant={urgent ? 'solid' : 'soft'}
          >
            <RocketIcon aria-hidden />
            {view.label}
          </Button>
        )}
      </div>
    </section>
  );
}
