import type { z } from 'zod';

const endpoint = 'https://api.github.com/graphql';

export interface Variables {
  cursor?: string | null;
}

export type GraphQL = <T>(query: string, schema: z.ZodType<T>, variables?: Variables) => Promise<T>;

export function createGraphQL(token: string, login: string): GraphQL {
  return async (query, schema, variables = {}) => {
    const response = await fetch(endpoint, {
      body: JSON.stringify({ query, variables: { ...variables, login } }),
      headers: { authorization: `bearer ${token}`, 'user-agent': 'rhseung.me build' },
      method: 'POST',
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      throw new Error(`github: ${String(response.status)}`);
    }
    return schema.parse(await response.json());
  };
}
