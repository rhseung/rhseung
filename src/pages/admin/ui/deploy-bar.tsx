import { useState } from 'react';
import { css } from 'styled-system/css';
import CircleCheckIcon from '~icons/keyline-icons/circle-check';
import CloudUploadIcon from '~icons/keyline-icons/cloud-upload';
import RocketIcon from '~icons/keyline-icons/rocket';
import { m } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import type { DeployState } from '../model/rows';
import { deploySite } from '../server/functions';

const styles = {
  bar: css({
    alignItems: 'center',
    bg: 'bg.card',
    borderRadius: 'lg',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'stack',
    justifyContent: 'space-between',
    paddingBlock: 'stack',
    paddingInline: 'md',
  }),
  count: css({ color: 'text.neutral.subtle', fontVariantNumeric: 'tabular-nums' }),
  danger: css({ color: 'text.danger' }),
  icon: css({ color: 'text.neutral', flex: 'none', height: 'icon', width: 'icon' }),
  note: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  side: css({ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 'md' }),
  state: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'stack',
    minWidth: 'zero',
    textStyle: 'body.b1',
  }),
};

type Request = 'failed' | 'idle' | 'pending' | 'started';

export function DeployBar({ deploy }: { deploy: DeployState }) {
  const [request, setRequest] = useState<Request>('idle');
  const clean = deploy.pending === 0;
  const Icon = clean ? CircleCheckIcon : CloudUploadIcon;
  const note =
    request === 'started'
      ? m.admin_deploy_started()
      : request === 'failed'
        ? m.admin_deploy_failed()
        : deploy.ready
          ? undefined
          : m.admin_deploy_unavailable();
  return (
    <div className={styles.bar}>
      <span className={styles.state}>
        <Icon aria-hidden className={styles.icon} />
        {clean ? (
          m.admin_deploy_clean()
        ) : (
          <span>
            {m.admin_deploy_pending()} <span className={styles.count}>{deploy.pending}</span>
          </span>
        )}
      </span>
      <span className={styles.side}>
        {note ? (
          <span className={request === 'failed' ? styles.danger : styles.note} role="status">
            {note}
          </span>
        ) : null}
        <Button
          disabled={!deploy.ready || request === 'started'}
          onClick={() => {
            setRequest('pending');
            deploySite()
              .then(() => setRequest('started'))
              .catch(() => setRequest('failed'));
          }}
          pending={request === 'pending'}
          variant={clean ? 'soft' : 'solid'}
        >
          <RocketIcon aria-hidden />
          {m.admin_deploy()}
        </Button>
      </span>
    </div>
  );
}
