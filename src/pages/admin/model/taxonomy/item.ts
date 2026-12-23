import { z } from 'zod/mini';
import type { Hue } from '@/shared/styles/palette';
import { hues } from '@/shared/styles/palette';
import { slugPattern } from '../entry';
import { isIconId } from '../icon/registry';

export const taxonomyKindIds = ['categories', 'linkKinds'] as const;
export type TaxonomyKind = (typeof taxonomyKindIds)[number];

export interface TaxonomyItem {
  hue: Hue | null;
  icon: string;
  label: { en: string; ko: string };
  slug: string;
  used: number;
}

export type Moves = Record<string, string>;

const slug = z.string().check(z.regex(slugPattern));

const item = z.object({
  hue: z.nullable(z.enum(hues)),
  icon: z.string().check(z.refine(isIconId, { message: 'unknown icon' })),
  label: z.object({ en: z.string(), ko: z.string().check(z.trim(), z.minLength(1)) }),
  slug,
});

export const taxonomySave = z
  .object({
    items: z.array(item).check(z.minLength(1)),
    kind: z.enum(taxonomyKindIds),
    moves: z.record(slug, slug),
  })
  .check(
    z.refine(({ items }) => new Set(items.map((each) => each.slug)).size === items.length, {
      message: 'duplicate slug',
    }),
  );

export function removedSlugs(existing: readonly string[], kept: readonly { slug: string }[]) {
  return existing.filter((each) => !kept.some(({ slug: other }) => other === each));
}

export function strandedSlugs(
  existing: readonly Pick<TaxonomyItem, 'slug' | 'used'>[],
  kept: readonly { slug: string }[],
  moves: Moves,
) {
  return existing.flatMap(({ slug: from, used }) => {
    const to = moves[from] ?? from;
    return used === 0 || kept.some(({ slug: other }) => other === to) ? [] : [from];
  });
}
