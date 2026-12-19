import { useEffect, useSyncExternalStore } from 'react';
import { z } from 'zod/mini';

export interface RemoteIcon {
  body: string;
  viewBox: string;
}

const size = z.optional(z.number());
const collection = z.object({
  height: size,
  icons: z.record(z.string(), z.object({ body: z.string(), height: size, width: size })),
  width: size,
});

const unsafe = /<script|\son\w+\s*=|javascript:/i;
const cache = new Map<string, null | RemoteIcon>();
const pending = new Set<string>();
const listeners = new Set<() => void>();
let scheduled = false;

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

async function load(prefix: string, names: string[]) {
  try {
    const response = await fetch(
      `https://api.iconify.design/${prefix}.json?icons=${names.map(encodeURIComponent).join(',')}`,
    );
    const data = collection.parse(await response.json());
    for (const name of names) {
      const icon = data.icons[name];
      cache.set(
        `${prefix}:${name}`,
        icon && !unsafe.test(icon.body)
          ? {
              body: icon.body,
              viewBox: `0 0 ${String(icon.width ?? data.width ?? 16)} ${String(icon.height ?? data.height ?? 16)}`,
            }
          : null,
      );
    }
  } catch {
    for (const name of names) {
      cache.set(`${prefix}:${name}`, null);
    }
  }
}

function flush() {
  scheduled = false;
  const groups = new Map<string, string[]>();
  for (const full of pending) {
    const [prefix = '', name = ''] = full.split(':');
    groups.set(prefix, [...(groups.get(prefix) ?? []), name]);
  }
  pending.clear();
  void Promise.all([...groups].map(async ([prefix, names]) => load(prefix, names))).then(notify);
}

function request(name: string) {
  if (cache.has(name) || pending.has(name) || !name.includes(':')) {
    return;
  }
  pending.add(name);
  if (!scheduled) {
    scheduled = true;
    queueMicrotask(flush);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useRemoteIcon(name: string) {
  const icon = useSyncExternalStore(
    subscribe,
    () => cache.get(name),
    () => undefined,
  );
  useEffect(() => request(name), [name]);
  return icon;
}
