import { expect, test } from 'vite-plus/test';
import type { Build } from './deploy';
import { buildStage, clock, fillLimit, fillRatio, typicalDuration } from './deploy';

function build(patch: Partial<Build>): Build {
  return { created: 0, id: 'b', outcome: null, running: null, stopped: null, ...patch };
}

test('reads the stage from build timestamps and outcome', () => {
  expect(buildStage(build({}))).toBe('preparing');
  expect(buildStage(build({ running: 10 }))).toBe('building');
  expect(buildStage(build({ outcome: 'success', running: 10, stopped: 70 }))).toBe('succeeded');
  expect(buildStage(build({ outcome: 'fail', running: 10, stopped: 70 }))).toBe('failed');
  expect(buildStage(build({ outcome: 'cancelled', stopped: 5 }))).toBe('failed');
});

test('takes the median of recent successful build durations', () => {
  const builds = [
    build({ outcome: 'success', stopped: 60_000 }),
    build({ outcome: 'fail', stopped: 5000 }),
    build({ outcome: 'success', stopped: 80_000 }),
    build({ outcome: 'success', stopped: 70_000 }),
    build({}),
  ];
  expect(typicalDuration(builds)).toBe(70_000);
  expect(typicalDuration(builds.slice(0, 3))).toBe(70_000);
  expect(typicalDuration([build({})])).toBeNull();
});

test('fills toward the expected duration but never completes on its own', () => {
  expect(fillRatio(35_000, 70_000)).toBe(0.5);
  expect(fillRatio(90_000, 70_000)).toBe(fillLimit);
  expect(fillRatio(-1, 70_000)).toBe(0);
  expect(fillRatio(10_000, null)).toBe(0);
});

test('formats elapsed time as minutes and seconds', () => {
  expect(clock(0)).toBe('0:00');
  expect(clock(42_400)).toBe('0:42');
  expect(clock(70_000)).toBe('1:10');
  expect(clock(-5)).toBe('0:00');
});
