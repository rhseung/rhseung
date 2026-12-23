import { getIconData, iconToSVG, stringToIcon } from '@iconify/utils';
import { loadCollectionFromFS } from '@iconify/utils/lib/loader/fs';
import type { SvgIcon } from '../src/shared/db/content-types';

const collections = new Map<string, ReturnType<typeof loadCollectionFromFS>>();

function collectionOf(prefix: string) {
  const loading = collections.get(prefix) ?? loadCollectionFromFS(prefix);
  collections.set(prefix, loading);
  return loading;
}

export async function resolveIcon(name: string): Promise<SvgIcon> {
  const parsed = stringToIcon(name);
  const collection = parsed ? await collectionOf(parsed.prefix) : undefined;
  const data = parsed && collection ? getIconData(collection, parsed.name) : null;
  if (!data) {
    throw new Error(`unknown icon: ${name}`);
  }
  const { attributes, body } = iconToSVG(data);
  return { body, viewBox: attributes.viewBox };
}

export function withIcons<T extends { icon: string }>(rows: T[]) {
  return Promise.all(rows.map(async (row) => ({ ...row, icon: await resolveIcon(row.icon) })));
}
