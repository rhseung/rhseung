import { env } from 'cloudflare:workers';
import { z } from 'zod/mini';
import type { Build } from '../model/deploy';

const instant = z.pipe(
  z.string(),
  z.transform((value) => Date.parse(value)),
);

const buildsResponse = z.object({
  result: z.array(
    z.object({
      build_outcome: z.nullable(z.string()),
      build_uuid: z.string(),
      created_on: instant,
      running_on: z.nullable(instant),
      stopped_on: z.nullable(instant),
    }),
  ),
});

export const buildsConfigured = () => Boolean(env.BUILDS_TOKEN);

export function buildLogUrl(id: string) {
  return `https://dash.cloudflare.com/${env.BUILDS_ACCOUNT}/workers/services/view/rhseung/production/builds/${id}`;
}

export async function listBuilds(): Promise<Build[]> {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.BUILDS_ACCOUNT}/builds/workers/${env.BUILDS_WORKER}/builds`,
    { headers: { authorization: `Bearer ${env.BUILDS_TOKEN}` } },
  );
  if (!response.ok) {
    throw new Error(`workers builds answered ${String(response.status)}`);
  }
  const { result } = buildsResponse.parse(await response.json());
  return result.map((build) => ({
    created: build.created_on,
    id: build.build_uuid,
    outcome: build.build_outcome,
    running: build.running_on,
    stopped: build.stopped_on,
  }));
}
