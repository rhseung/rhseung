import { m } from '@/shared/i18n';
import { dayLabel, minuteLabel } from '@/shared/lib/period';
import { Temporal } from '@/shared/lib/temporal';

export interface DeployState {
  built: number;
  pending: number;
  ready: boolean;
}

export interface Build {
  created: number;
  id: string;
  outcome: null | string;
  running: null | number;
  stopped: null | number;
}

export type BuildStage = 'active' | 'failed' | 'succeeded';

export const fillLimit = 0.97;

export function buildStage(build: Build): BuildStage {
  if (build.stopped !== null) {
    return build.outcome === 'success' ? 'succeeded' : 'failed';
  }
  return 'active';
}

export function isActive(build: Build) {
  return build.stopped === null;
}

export function lastDuration(builds: readonly Build[]) {
  const last = builds.find((build) => build.stopped !== null && build.outcome === 'success');
  return last?.stopped ? last.stopped - last.created : null;
}

export function typicalDuration(builds: readonly Build[], sample = 10) {
  const durations = builds
    .flatMap((build) =>
      build.stopped !== null && build.outcome === 'success' ? [build.stopped - build.created] : [],
    )
    .slice(0, sample)
    .toSorted((a, b) => a - b);
  if (durations.length === 0) {
    return null;
  }
  const middle = Math.floor(durations.length / 2);
  const upper = durations[middle] ?? 0;
  const lower = durations[middle - 1] ?? upper;
  return durations.length % 2 === 0 ? (lower + upper) / 2 : upper;
}

export function fillRatio(elapsed: number, expected: null | number) {
  if (expected === null || expected <= 0) {
    return 0;
  }
  return Math.min(Math.max(elapsed / expected, 0), fillLimit);
}

export function clock(milliseconds: number) {
  const seconds = Math.max(0, Math.round(milliseconds / 1000));
  return `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;
}

export function deployedLabel(built: Temporal.Instant, now = Temporal.Now.instant()) {
  const day = dayLabel(built);
  return day === dayLabel(now)
    ? m.admin_deploy_today({ time: minuteLabel(built).slice(day.length + 1) })
    : day;
}
