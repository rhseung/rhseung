export type Step<T> =
  | { after: T; at: number; before: T; field: string; kind: 'fields' }
  | { kind: 'body' };

export interface History<T> {
  redo: Step<T>[];
  undo: Step<T>[];
}

export const typingPause = 1000;

export function emptyHistory<T>(): History<T> {
  return { redo: [], undo: [] };
}

function same(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function changedField(before: object, after: object) {
  const from = new Map(Object.entries(before));
  const to = new Map(Object.entries(after));
  return [...new Set([...from.keys(), ...to.keys()])]
    .filter((key) => !same(from.get(key), to.get(key)))
    .toSorted()
    .join(' ');
}

export function recordFields<T extends object>(
  history: History<T>,
  before: T,
  after: T,
  at: number,
): History<T> {
  const field = changedField(before, after);
  if (!field) {
    return history;
  }
  const last = history.undo.at(-1);
  if (last?.kind === 'fields' && last.field === field && at - last.at < typingPause) {
    const rest = history.undo.slice(0, -1);
    return {
      redo: [],
      undo: same(last.before, after) ? rest : [...rest, { ...last, after, at }],
    };
  }
  return { redo: [], undo: [...history.undo, { after, at, before, field, kind: 'fields' }] };
}

export function recordBody<T>(history: History<T>): History<T> {
  return { redo: [], undo: [...history.undo, { kind: 'body' }] };
}

export function stepBack<T>(history: History<T>) {
  const step = history.undo.at(-1);
  return step
    ? { history: { redo: [...history.redo, step], undo: history.undo.slice(0, -1) }, step }
    : undefined;
}

export function stepForward<T>(history: History<T>) {
  const step = history.redo.at(-1);
  return step
    ? { history: { redo: history.redo.slice(0, -1), undo: [...history.undo, step] }, step }
    : undefined;
}

function withoutLastBody<T>(steps: Step<T>[]) {
  const index = steps.findLastIndex((step) => step.kind === 'body');
  return index === -1 ? steps : steps.toSpliced(index, 1);
}

export function bodyUndone<T>(history: History<T>): History<T> {
  return { redo: [...history.redo, { kind: 'body' }], undo: withoutLastBody(history.undo) };
}

export function bodyRedone<T>(history: History<T>): History<T> {
  return { redo: withoutLastBody(history.redo), undo: [...history.undo, { kind: 'body' }] };
}

export function withoutBody<T>(history: History<T>): History<T> {
  return {
    redo: history.redo.filter((step) => step.kind === 'fields'),
    undo: history.undo.filter((step) => step.kind === 'fields'),
  };
}
