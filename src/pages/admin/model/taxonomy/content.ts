import type { AdminContent } from '@/shared/db';
import type { TaxonomyItem, TaxonomyKind } from './item';

function withUses(items: Omit<TaxonomyItem, 'used'>[], values: string[]): TaxonomyItem[] {
  return items.map(({ hue, icon, label, slug }) => ({
    hue,
    icon,
    label,
    slug,
    used: values.filter((value) => value === slug).length,
  }));
}

export function taxonomyOf(content: AdminContent): Record<TaxonomyKind, TaxonomyItem[]> {
  const kinds = [...content.projects, ...content.research, ...content.positions].flatMap((item) =>
    item.links.map((link) => link.kind),
  );
  return {
    categories: withUses(
      content.categories,
      content.projects.map((project) => project.category),
    ),
    linkKinds: withUses(content.linkKinds, kinds),
  };
}
