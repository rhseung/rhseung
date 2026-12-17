import type { Redirect } from './content-types';

export function movedSlug(redirects: Redirect[], table: Redirect['table'], slug: string) {
  return redirects.find((item) => item.table === table && item.from === slug)?.to;
}
