import { expect, test } from 'vite-plus/test';
import {
  bodyUndone,
  emptyHistory,
  recordBody,
  recordFields,
  stepBack,
  stepForward,
  typingPause,
  withoutBody,
} from './history';

const start = { slug: 'a', wip: true };

test('typing into one field without a pause is one step', () => {
  let history = recordFields(emptyHistory<typeof start>(), start, { ...start, slug: 'ab' }, 0);
  history = recordFields(history, { ...start, slug: 'ab' }, { ...start, slug: 'abc' }, 300);
  expect(history.undo).toEqual([
    { after: { ...start, slug: 'abc' }, at: 300, before: start, field: 'slug', kind: 'fields' },
  ]);
});

test('a pause or another field starts a new step', () => {
  let history = recordFields(emptyHistory<typeof start>(), start, { ...start, slug: 'ab' }, 0);
  history = recordFields(history, { ...start, slug: 'ab' }, { ...start, slug: 'abc' }, typingPause);
  history = recordFields(history, { ...start, slug: 'abc' }, { slug: 'abc', wip: false }, 1100);
  expect(history.undo.map((step) => (step.kind === 'fields' ? step.field : step.kind))).toEqual([
    'slug',
    'slug',
    'wip',
  ]);
});

test('typing back to where a step began drops the step', () => {
  let history = recordFields(emptyHistory<typeof start>(), start, { ...start, slug: 'ab' }, 0);
  history = recordFields(history, { ...start, slug: 'ab' }, start, 200);
  expect(history.undo).toEqual([]);
});

test('field and body steps share one timeline that undo walks backwards', () => {
  let history = recordFields(emptyHistory<typeof start>(), start, { ...start, wip: false }, 0);
  history = recordBody(history);
  const back = stepBack(history);
  expect(back?.step.kind).toBe('body');
  const again = back && stepBack(back.history);
  expect(again?.step.kind).toBe('fields');
  const forward = again && stepForward(again.history);
  expect(forward?.step.kind).toBe('fields');
});

test('a new change clears what could be redone', () => {
  const history =
    stepBack(recordBody(emptyHistory<typeof start>()))?.history ?? emptyHistory<typeof start>();
  expect(recordFields(history, start, { ...start, wip: false }, 0).redo).toEqual([]);
});

test('a body undo from elsewhere moves the latest body step, not the latest step', () => {
  let history = recordBody(emptyHistory<typeof start>());
  history = recordFields(history, start, { ...start, wip: false }, 0);
  history = bodyUndone(history);
  expect(history.undo.map((step) => step.kind)).toEqual(['fields']);
  expect(history.redo.map((step) => step.kind)).toEqual(['body']);
});

test('a fresh editor forgets body steps but keeps field steps', () => {
  const history = recordFields(
    recordBody(emptyHistory<typeof start>()),
    start,
    { ...start, wip: false },
    0,
  );
  expect(withoutBody(history).undo.map((step) => step.kind)).toEqual(['fields']);
});
