import type { Hue } from '@/shared/styles/palette';
import { defaultIcon } from '../icon/registry';
import type { Moves, TaxonomyItem } from './item';

export interface TaxonomyDraft {
  hue: Hue | null;
  icon: string;
  key: string;
  label: { en: string; ko: string };
}

interface Removal {
  index: number;
  item: TaxonomyDraft;
  to?: string;
}

export interface TaxonomyEdit {
  existing: TaxonomyItem[];
  items: TaxonomyDraft[];
  removals: Removal[];
}

export function startEdit(existing: TaxonomyItem[]): TaxonomyEdit {
  return {
    existing,
    items: existing.map(({ hue, icon, label, slug }) => ({ hue, icon, key: slug, label })),
    removals: [],
  };
}

export function addItem(edit: TaxonomyEdit, key: string): TaxonomyEdit {
  const item = { hue: null, icon: defaultIcon, key, label: { en: '', ko: '' } };
  return { ...edit, items: [...edit.items, item] };
}

export function patchItem(
  edit: TaxonomyEdit,
  key: string,
  patch: Partial<Omit<TaxonomyDraft, 'key'>>,
): TaxonomyEdit {
  return {
    ...edit,
    items: edit.items.map((item) => (item.key === key ? { ...item, ...patch } : item)),
  };
}

export function moveItem(edit: TaxonomyEdit, from: number, to: number): TaxonomyEdit {
  const items = [...edit.items];
  items.splice(to, 0, ...items.splice(from, 1));
  return { ...edit, items };
}

function targetOf({ removals }: TaxonomyEdit, key: string): string {
  return removals.reduce(
    (current, { item, to }) => (item.key === current && to ? to : current),
    key,
  );
}

export function usesOf(edit: TaxonomyEdit, key: string) {
  return edit.existing
    .filter(({ slug }) => targetOf(edit, slug) === key)
    .reduce((sum, { used }) => sum + used, 0);
}

export function removeItem(edit: TaxonomyEdit, key: string, to?: string): TaxonomyEdit {
  const index = edit.items.findIndex((item) => item.key === key);
  const item = edit.items[index];
  return item
    ? {
        ...edit,
        items: edit.items.filter((each) => each !== item),
        removals: [...edit.removals, { index, item, ...(to ? { to } : null) }],
      }
    : edit;
}

export function undoRemoval(edit: TaxonomyEdit): TaxonomyEdit {
  const last = edit.removals.at(-1);
  return last
    ? {
        ...edit,
        items: edit.items.toSpliced(last.index, 0, last.item),
        removals: edit.removals.slice(0, -1),
      }
    : edit;
}

function slugFrom(name: string, fallback: string, taken: Set<string>) {
  const base =
    name
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, '-')
      .replaceAll(/^-|-$/g, '') || fallback;
  let slug = base;
  for (let count = 2; taken.has(slug); count += 1) {
    slug = `${base}-${String(count)}`;
  }
  taken.add(slug);
  return slug;
}

export function toSave(edit: TaxonomyEdit, fallback: string) {
  const taken = new Set(edit.existing.map(({ slug }) => slug));
  const slugs = new Map(edit.existing.map(({ slug }) => [slug, slug]));
  const items = edit.items.map(({ hue, icon, key, label }) => {
    const slug = slugs.get(key) ?? slugFrom(label.en, fallback, taken);
    slugs.set(key, slug);
    return { hue, icon, label, slug };
  });
  const moves: Moves = {};
  for (const { slug, used } of edit.existing) {
    const target = slugs.get(targetOf(edit, slug));
    if (used > 0 && target && target !== slug) {
      moves[slug] = target;
    }
  }
  return { items, moves };
}
