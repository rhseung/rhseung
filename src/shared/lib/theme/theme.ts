import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'dark' | 'light' | 'system';

export const nextThemeMode: Record<ThemeMode, ThemeMode> = {
  dark: 'system',
  light: 'dark',
  system: 'light',
};

const storageKey = 'theme';
const darkQuery = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();

export const themeScript = `(()=>{let m;try{m=localStorage.getItem('${storageKey}')}catch{}const d=m==='dark'||(m!=='light'&&matchMedia('${darkQuery}').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light'})()`;

function readMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved === 'dark' || saved === 'light' ? saved : 'system';
  } catch {
    return 'system';
  }
}

function writeMode(mode: ThemeMode) {
  try {
    if (mode === 'system') {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, mode);
    }
  } catch {
    return;
  }
}

function resolvesDark(mode: ThemeMode) {
  return mode === 'system' ? matchMedia(darkQuery).matches : mode === 'dark';
}

function paint(mode: ThemeMode) {
  const dark = resolvesDark(mode);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function followSystem() {
  if (readMode() === 'system') {
    paint('system');
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const query = matchMedia(darkQuery);
  query.addEventListener('change', followSystem);
  return () => {
    listeners.delete(listener);
    query.removeEventListener('change', followSystem);
  };
}

export function cycleThemeMode() {
  const current = readMode();
  const next = nextThemeMode[current];
  const changesColor = resolvesDark(next) !== resolvesDark(current);
  writeMode(next);
  const apply = () => {
    paint(next);
    notify();
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!changesColor || reduceMotion || !('startViewTransition' in document)) {
    apply();
    return;
  }
  document
    .startViewTransition({ types: ['theme'], update: () => flushSync(apply) })
    .ready.catch(() => undefined);
}

export function useThemeMode() {
  return useSyncExternalStore(subscribe, readMode, () => 'system' as const);
}
