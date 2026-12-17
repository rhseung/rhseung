import { z } from 'zod/mini';
import { slugPattern } from './entry';

export type TaxonomyKind = 'categories' | 'linkKinds';

export interface TaxonomyItem {
  icon?: string;
  label: { en: string; ko: string };
  slug: string;
  used: boolean;
}

const item = z.object({
  icon: z.optional(z.string().check(z.minLength(1))),
  label: z.object({ en: z.string(), ko: z.string().check(z.trim(), z.minLength(1)) }),
  slug: z.string().check(z.regex(slugPattern)),
});

export const taxonomySave = z
  .object({
    items: z.array(item).check(z.minLength(1)),
    kind: z.enum(['categories', 'linkKinds']),
  })
  .check(
    z.refine(({ items }) => new Set(items.map(({ slug }) => slug)).size === items.length, {
      message: 'duplicate slug',
    }),
  );

export function removedSlugs(existing: readonly string[], kept: readonly { slug: string }[]) {
  return existing.filter((slug) => !kept.some((each) => each.slug === slug));
}
