import { createRouter } from '@tanstack/react-router';
import { deLocalizeUrl, localizeUrl } from '@/shared/i18n';
import { transitionTypes } from '@/shared/lib/transition';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  return createRouter({
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultViewTransition: { types: transitionTypes },
    rewrite: {
      input: ({ url }) => deLocalizeUrl(url),
      output: ({ url }) => localizeUrl(url),
    },
    routeTree,
    scrollRestoration: true,
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
