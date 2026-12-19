import handler from '@tanstack/react-start/server-entry';
import { movedSlug, redirects } from '@/shared/db';
import type { Locale } from '@/shared/i18n';
import { cookieName, isLocale } from '@/shared/i18n';
import { paraglideMiddleware } from '@/shared/i18n/index.server';
import { legacyLocale, legacyPath } from '@/shared/lib/route';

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
  const [prefix, prefixLocale] = prefixed.exec(url.pathname) ?? [];
  const bare = prefix ? url.pathname.slice(prefix.length) || '/' : url.pathname;
  const moved = legacyPath(bare);
  if (!prefix && !moved) {
    return undefined;
  }
  const locale = prefixLocale ?? legacyLocale(bare);
  const target = new URL(moved ?? bare, url.origin);
  target.search = url.search;
  const renamed =
    target.pathname === '/projects' && movedSlug(redirects, 'projects', target.hash.slice(1));
  if (renamed) {
    target.hash = renamed;
  }
  const headers = new Headers({ Location: target.toString() });
  if (locale && isLocale(locale)) {
    headers.set('Set-Cookie', localeCookie(locale));
  }
  return new Response(null, { headers, status: 301 });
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
