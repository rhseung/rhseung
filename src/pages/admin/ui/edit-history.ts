import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { History } from '../model/history';
import {
  bodyRedone,
  bodyUndone,
  emptyHistory,
  recordBody,
  recordFields,
  stepBack,
  stepForward,
  withoutBody,
} from '../model/history';

export interface BodyHistory {
  close: () => void;
  redo: () => void;
  undo: () => void;
}

export type BodyEvent = 'new' | 'redo' | 'undo';

export interface HistoryLink {
  bind: (body: BodyHistory | null) => void;
  canRedo: boolean;
  canUndo: boolean;
  onBody: (event: BodyEvent) => void;
  redo: () => void;
  undo: () => void;
}

export const historyScope = 'data-history';

function owns(element: Element | null) {
  const typing = element?.closest('input, textarea, select, [contenteditable="true"]');
  return !typing || Boolean(typing.closest(`[${historyScope}]`));
}

export function useEditHistory<T extends object>(apply: (fields: T) => void) {
  const [history, setHistory] = useState<History<T>>(emptyHistory);
  const current = useRef(history);
  const body = useRef<BodyHistory | null>(null);
  const commit = (next: History<T>) => {
    current.current = next;
    setHistory(next);
  };

  const record = (before: T, after: T) => {
    const next = recordFields(current.current, before, after, performance.now());
    if (next !== current.current) {
      body.current?.close();
      commit(next);
    }
  };
  const undo = () => {
    const back = stepBack(current.current);
    if (!back) {
      return;
    }
    commit(back.history);
    if (back.step.kind === 'body') {
      body.current?.undo();
    } else {
      apply(back.step.before);
    }
  };
  const redo = () => {
    const forward = stepForward(current.current);
    if (!forward) {
      return;
    }
    commit(forward.history);
    if (forward.step.kind === 'body') {
      body.current?.redo();
    } else {
      apply(forward.step.after);
    }
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (!(event.metaKey || event.ctrlKey) || event.altKey || (key !== 'z' && key !== 'y')) {
      return;
    }
    if (!owns(document.activeElement)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (key === 'y' || event.shiftKey) {
      redo();
    } else {
      undo();
    }
  });
  const onInput = useEffectEvent((event: InputEvent) => {
    if (event.inputType !== 'historyUndo' && event.inputType !== 'historyRedo') {
      return;
    }
    if (!owns(document.activeElement)) {
      return;
    }
    event.preventDefault();
    if (event.inputType === 'historyRedo') {
      redo();
    } else {
      undo();
    }
  });
  useEffect(() => {
    const key = (event: KeyboardEvent) => onKey(event);
    const input = (event: InputEvent) => onInput(event);
    window.addEventListener('keydown', key, { capture: true });
    window.addEventListener('beforeinput', input, { capture: true });
    return () => {
      window.removeEventListener('keydown', key, { capture: true });
      window.removeEventListener('beforeinput', input, { capture: true });
    };
  }, []);

  const link: HistoryLink = {
    bind: (next) => {
      if (body.current !== next) {
        body.current = next;
        commit(withoutBody(current.current));
      }
    },
    canRedo: history.redo.length > 0,
    canUndo: history.undo.length > 0,
    onBody: (event) => {
      commit(
        event === 'new'
          ? recordBody(current.current)
          : event === 'undo'
            ? bodyUndone(current.current)
            : bodyRedone(current.current),
      );
    },
    redo,
    undo,
  };
  return { link, record };
}
