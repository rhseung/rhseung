import { expect, test } from 'vite-plus/test';
import { Temporal } from '../src/shared/lib/temporal';
import { moduleSource } from './module-source';

test('instants are rebuilt as Temporal.Instant, everything else is JSON', () => {
  const at = Temporal.Instant.from('2026-08-30T15:00:00Z');
  expect(moduleSource({ items: [{ at, slug: 'a', start: { year: 2026 } }] }, '/t.ts')).toBe(
    [
      'import { Temporal } from "/t.ts";',
      'export const items = [{"at":Temporal.Instant.from("2026-08-30T15:00:00Z"),"slug":"a","start":{"year":2026}}];',
    ].join('\n'),
  );
});
