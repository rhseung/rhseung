import type { AdminKindId } from './kinds';
import { recordSearch } from './record';

export function entryLink(kind: AdminKindId, { slug, type }: { slug: string; type?: string }) {
  return {
    params: { kind, slug },
    search: recordSearch(type),
    to: '/admin/$kind/$slug',
  } as const;
}
