import { css } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import CircleAlertIcon from '~icons/keyline-icons/circle-alert';
import { m } from '@/shared/i18n';
import { PendingText, Spinner } from '@/shared/ui/pending';

export type SaveStatus = 'blocked' | 'failed' | 'saved' | 'saving' | 'uploadFailed';

const styles = {
  status: css({
    '&[data-tone=danger]': { color: 'text.danger' },
    '& svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    flex: 'none',
    gap: 'xs',
    paddingInline: 'sm',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  statusLabels: css({
    '& > :not([data-shown])': { visibility: 'hidden' },
    '& > *': { gridArea: '1 / 1' },
    display: 'grid',
  }),
};

const statusLabels = {
  blocked: m.editor_save_blocked,
  failed: m.editor_save_failed,
  saved: m.editor_saved,
  saving: m.editor_saving,
  uploadFailed: m.editor_upload_failed,
};

export function Status({ status }: { status: SaveStatus }) {
  const danger = status === 'blocked' || status === 'failed' || status === 'uploadFailed';
  const Icon = danger ? CircleAlertIcon : CheckIcon;
  return (
    <span className={styles.status} data-tone={danger ? 'danger' : undefined} role="status">
      {status === 'saving' ? <Spinner /> : <Icon aria-hidden />}
      {danger ? (
        statusLabels[status]()
      ) : (
        <span className={styles.statusLabels}>
          <span data-shown={status === 'saved' ? '' : undefined}>{statusLabels.saved()}</span>
          <span data-shown={status === 'saving' ? '' : undefined}>
            <PendingText>{statusLabels.saving()}</PendingText>
          </span>
        </span>
      )}
    </span>
  );
}
