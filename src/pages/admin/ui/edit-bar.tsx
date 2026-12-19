import { Toolbar } from '@base-ui/react/toolbar';
import type { ReactNode } from 'react';
import { css, cx } from 'styled-system/css';
import RedoIcon from '~icons/keyline-icons/redo';
import UndoIcon from '~icons/keyline-icons/undo';
import { m } from '@/shared/i18n';
import type { HistoryLink } from './edit-history';
import { Tool, toolStyles } from './editor-tools';

const bar = css({
  insetBlockEnd: 'lg',
  marginBlockStart: 'xl',
  marginInline: 'auto',
  position: 'sticky',
  zIndex: 'raised',
});

export function EditBar({ history, status }: { history: HistoryLink; status: ReactNode }) {
  return (
    <Toolbar.Root aria-label={m.editor_toolbar()} className={cx(toolStyles.bar, bar)}>
      {status}
      <Toolbar.Separator className={toolStyles.separator} />
      <Tool
        disabled={!history.canUndo}
        icon={UndoIcon}
        label={m.editor_undo()}
        onClick={history.undo}
      />
      <Tool
        disabled={!history.canRedo}
        icon={RedoIcon}
        label={m.editor_redo()}
        onClick={history.redo}
      />
    </Toolbar.Root>
  );
}
