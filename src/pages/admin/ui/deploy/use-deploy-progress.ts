import { useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import type { Build } from '../../model/deploy';
import { buildStage, isActive } from '../../model/deploy';
import { deploySite, getDeployProgress } from '../../server/functions';

type TrackedBuild = Build & { log: string };

export type DeployPhase =
  | { build: TrackedBuild; expected: null | number; kind: 'active' }
  | { build: TrackedBuild; kind: 'failed' }
  | { build: TrackedBuild; kind: 'succeeded' }
  | { kind: 'idle' }
  | { kind: 'requesting' }
  | { kind: 'unstarted' }
  | { kind: 'untracked' }
  | { kind: 'waiting'; since: number };

const pollEvery = 3000;
const giveUpAfter = 90_000;
const clockSkew = 10_000;

export function useNow(running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) {
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return now;
}

function settle(build: TrackedBuild, expected: null | number): DeployPhase {
  if (isActive(build)) {
    return { build, expected, kind: 'active' };
  }
  return { build, kind: buildStage(build) === 'succeeded' ? 'succeeded' : 'failed' };
}

type Progress = Awaited<ReturnType<typeof getDeployProgress>>;

function advance(current: DeployPhase, progress: Progress, now: number): DeployPhase {
  const latest = progress?.latest;
  if (current.kind === 'waiting') {
    if (latest && latest.created >= current.since - clockSkew) {
      return settle(latest, progress.expected);
    }
    return now - current.since > giveUpAfter ? { kind: 'untracked' } : current;
  }
  if (current.kind === 'active' && latest) {
    const expected = latest.id === current.build.id ? current.expected : null;
    return settle(latest, expected ?? progress.expected);
  }
  return current;
}

export function useDeployProgress() {
  const router = useRouter();
  const [phase, setPhase] = useState<DeployPhase>({ kind: 'idle' });
  const [last, setLast] = useState<null | number>(null);

  useEffect(() => {
    let cancelled = false;
    getDeployProgress()
      .then((progress) => {
        if (cancelled || !progress) {
          return;
        }
        setLast(progress.last);
        if (progress.latest && isActive(progress.latest)) {
          setPhase({ build: progress.latest, expected: progress.expected, kind: 'active' });
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const polling = phase.kind === 'active' || phase.kind === 'waiting';
  useEffect(() => {
    if (!polling) {
      return;
    }
    const timer = setInterval(() => {
      getDeployProgress()
        .then((progress) => {
          setPhase((current) => advance(current, progress, Date.now()));
          if (progress) {
            setLast(progress.last);
          }
        })
        .catch(() => setPhase((current) => advance(current, null, Date.now())));
    }, pollEvery);
    return () => clearInterval(timer);
  }, [polling]);

  const succeeded = phase.kind === 'succeeded';
  useEffect(() => {
    if (succeeded) {
      void router.invalidate({ filter: (match) => match.routeId === '/admin/' });
    }
  }, [router, succeeded]);

  const deploy = () => {
    setPhase({ kind: 'requesting' });
    deploySite()
      .then(({ tracked }) =>
        setPhase(tracked ? { kind: 'waiting', since: Date.now() } : { kind: 'untracked' }),
      )
      .catch(() => setPhase({ kind: 'unstarted' }));
  };

  return { deploy, last, phase };
}
