import handler from '@tanstack/react-start/server-entry';
import type { Locale } from '@/shared/i18n';
import { cookieName, isLocale } from '@/shared/i18n';
import { paraglideMiddleware } from '@/shared/i18n/index.server';

const prefixed = /^\/(ko|en)(?=\/|$)/;

function localeCookie(locale: Locale) {
  return `${cookieName}=${locale}; Path=/; Max-Age=34560000; SameSite=Lax`;
}

function hasLocaleCookie(request: Request) {
  return (request.headers.get('Cookie') ?? '')
    .split(';')
    .some((pair) => pair.trim().startsWith(`${cookieName}=`));
}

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
      'Set-Cookie': localeCookie(locale),
    },
    status: 301,
  });
}

async function render(request: Request, locale: Locale) {
  const response = await handler.fetch(request);
  if (hasLocaleCookie(request) || !response.headers.get('Content-Type')?.startsWith('text/html')) {
    return response;
  }
  const pinned = new Response(response.body, response);
  pinned.headers.append('Set-Cookie', localeCookie(locale));
  return pinned;
}

export default {
  fetch(request: Request) {
    return (
      legacyRedirect(request) ??
      paraglideMiddleware(request, ({ locale }) => render(request, locale))
    );
  },
};
