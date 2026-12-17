import handler from '@tanstack/react-start/server-entry';
import { cookieName, isLocale } from '@/shared/i18n';
import { paraglideMiddleware } from '@/shared/i18n/index.server';

const prefixed = /^\/(ko|en)(?=\/|$)/;

function legacyRedirect(request: Request) {
  const url = new URL(request.url);
  const [prefix, locale] = prefixed.exec(url.pathname) ?? [];
  if (!prefix || !locale || !isLocale(locale)) {
    return undefined;
  }
  url.pathname = url.pathname.slice(prefix.length) || '/';
  return new Response(null, {
    headers: {
      Location: url.toString(),
      'Set-Cookie': `${cookieName}=${locale}; Path=/; Max-Age=34560000; SameSite=Lax`,
    },
    status: 301,
  });
}

export default {
  fetch(request: Request) {
    return legacyRedirect(request) ?? paraglideMiddleware(request, () => handler.fetch(request));
  },
};
