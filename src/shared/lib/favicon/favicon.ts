const hostPattern = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export function faviconHost(href: string | undefined) {
  const host = href === undefined ? undefined : URL.parse(href)?.hostname;
  return host && hostPattern.test(host) ? host : undefined;
}

export function faviconPath(host: string) {
  return `/api/favicon/${host}`;
}

export function faviconSource(host: string) {
  return hostPattern.test(host)
    ? `https://www.google.com/s2/favicons?domain=${host}&sz=64`
    : undefined;
}
