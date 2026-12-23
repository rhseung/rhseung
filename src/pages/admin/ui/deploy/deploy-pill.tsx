import { css } from 'styled-system/css';
import { DeployMeter, isRunning } from './deploy-meter';
import { useDeploy } from './deploy-provider';

const slot = css({ display: 'inline-flex', marginInlineEnd: 'xs' });

export function DeployPill() {
  const { phase } = useDeploy();
  return isRunning(phase) ? (
    <span className={slot}>
      <DeployMeter phase={phase} size="tiny" />
    </span>
  ) : null;
}
