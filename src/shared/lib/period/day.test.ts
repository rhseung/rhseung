import { expect, test } from 'vite-plus/test';
import { Temporal } from '@/shared/lib/temporal';
import { dayLabel, minuteLabel } from '.';

test('a day is read in Korean time, so a late-evening UTC instant is the next day', () => {
  expect(dayLabel(Temporal.Instant.from('2026-08-30T15:00:00Z'))).toBe('2026.08.31');
  expect(dayLabel(Temporal.Instant.from('2026-08-30T14:59:00Z'))).toBe('2026.08.30');
});

test('a minute label keeps the Korean day and pads the clock', () => {
  expect(minuteLabel(Temporal.Instant.from('2026-08-30T15:05:00Z'))).toBe('2026.08.31 00:05');
});
