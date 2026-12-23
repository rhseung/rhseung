import HashIcon from '~icons/keyline-icons/hash';
import type { Icon } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';
import { iconOf } from '../icon/registry';
import type { AdminKindId } from '../kinds';
import type { AdminList } from '../rows';
import type { StateDefinition } from '../state';
import { progress, visibility } from '../state';
import type { FacetId, RowFilter } from './filter';

export interface FacetOption {
  hue: Hue | null;
  icon: Icon;
  label: string;
  value: string;
}

export interface Facet {
  id: FacetId;
  label: string;
  options: FacetOption[];
}

function fromState(value: string, { hue, icon, label }: StateDefinition): FacetOption {
  return { hue, icon, label: label(), value };
}

const definitions: Record<
  FacetId,
  { label: () => string; options: (list: AdminList) => FacetOption[] }
> = {
  category: {
    label: m.admin_categories,
    options: ({ categories }) =>
      categories.map(({ hue, icon, label, slug }) => ({
        hue,
        icon: iconOf(icon),
        label: label.ko,
        value: slug,
      })),
  },
  progress: {
    label: m.admin_filter_progress,
    options: () => [fromState('ongoing', progress.ongoing), fromState('done', progress.done)],
  },
  status: {
    label: m.admin_filter_status,
    options: () => [fromState('public', visibility.public), fromState('draft', visibility.draft)],
  },
  tag: {
    label: m.admin_filter_tag,
    options: ({ rows }) =>
      [...new Set(rows.flatMap(({ tags = [] }) => tags))].map((tag) => ({
        hue: null,
        icon: HashIcon,
        label: tag,
        value: tag,
      })),
  },
};

const kindFacets: Record<AdminKindId, FacetId[]> = {
  career: ['status'],
  notes: ['status', 'tag'],
  posts: ['status', 'tag'],
  projects: ['status', 'progress', 'category'],
  research: ['status', 'progress'],
};

export function facetsOf(kind: AdminKindId, list: AdminList): Facet[] {
  return kindFacets[kind]
    .map((id) => ({
      id,
      label: definitions[id].label(),
      options: definitions[id].options(list),
    }))
    .filter(({ options }) => options.length > 0);
}

export function withoutStale(facets: Facet[], filter: RowFilter): RowFilter {
  return {
    ...filter,
    picked: filter.picked.filter(({ facet, value }) =>
      facets.some(
        ({ id, options }) => id === facet && options.some((option) => option.value === value),
      ),
    ),
  };
}
