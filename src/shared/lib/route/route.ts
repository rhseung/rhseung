import { notFound } from '@tanstack/react-router';

export function notFoundError() {
  return Object.assign(new Error('Not found'), notFound());
}

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    wide?: boolean;
  }
}

declare module '@tanstack/history' {
  interface HistoryState {
    editor?: string;
  }
}
