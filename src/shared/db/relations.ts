import type { Relation } from './content-types';

type ContentTable = Relation['fromTable'];

export function relatedSlugs(
  relations: Relation[],
  entry: { slug: string; table: ContentTable },
  table: ContentTable,
) {
  return relations.flatMap((relation) => {
    if (relation.fromTable === entry.table && relation.fromSlug === entry.slug) {
      return relation.toTable === table ? [relation.toSlug] : [];
    }
    if (relation.toTable === entry.table && relation.toSlug === entry.slug) {
      return relation.fromTable === table ? [relation.fromSlug] : [];
    }
    return [];
  });
}
