import type { AdminKindId } from './kinds';
import type { CareerType } from './record';

export type CreateTarget =
  | { kind: 'career'; type: CareerType }
  | { kind: 'research'; type: 'research' }
  | { kind: Exclude<AdminKindId, 'career' | 'research'>; type?: never };

export function pageTarget(kind: AdminKindId): CreateTarget | undefined {
  switch (kind) {
    case 'career': {
      return undefined;
    }
    case 'research': {
      return { kind, type: kind };
    }
    case 'notes':
    case 'posts':
    case 'projects': {
      return { kind };
    }
  }
}
