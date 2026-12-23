import { m } from '@/shared/i18n';
import type { TaxonomyKind } from './item';

export interface TaxonomyKindDefinition {
  add: () => string;
  fallbackSlug: string;
  hint: () => string;
  leadingIcons: string[];
  moved: (input: { count: number; label: string; to: string }) => string;
  moveHint: (input: { count: number }) => string;
  sortable: boolean;
  title: () => string;
}

export const taxonomyKinds: Record<TaxonomyKind, TaxonomyKindDefinition> = {
  categories: {
    add: m.editor_taxonomy_add_category,
    fallbackSlug: 'category',
    hint: m.editor_taxonomy_categories_hint,
    leadingIcons: [],
    moved: m.taxonomy_category_moved,
    moveHint: m.taxonomy_category_move_hint,
    sortable: true,
    title: m.editor_taxonomy_categories,
  },
  linkKinds: {
    add: m.editor_taxonomy_add_link_kind,
    fallbackSlug: 'link',
    hint: m.editor_taxonomy_link_kinds_hint,
    leadingIcons: ['logo', 'link'],
    moved: m.taxonomy_link_kind_moved,
    moveHint: m.taxonomy_link_kind_move_hint,
    sortable: false,
    title: m.editor_taxonomy_link_kinds,
  },
};
