import { useSyncExternalStore } from 'react';
import type { Locale } from './paraglide/runtime.js';
import { getLocale, setLocale } from './paraglide/runtime.js';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function changeLocale(next: Locale) {
  void setLocale(next, { reload: false });
  document.documentElement.lang = next;
  for (const listener of listeners) {
    listener();
  }
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getLocale, getLocale);
}
