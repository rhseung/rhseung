import { createFileRoute } from '@tanstack/react-router';
import { faviconSource } from '@/shared/lib/favicon';

const day = 60 * 60 * 24;

function missing() {
  return new Response(null, {
    headers: { 'Cache-Control': `public, max-age=${String(day)}` },
    status: 404,
  });
}

async function fetchFavicon(host: string) {
  const source = faviconSource(host);
  if (!source) {
    return missing();
  }
  try {
    const upstream = await fetch(source, { signal: AbortSignal.timeout(5000) });
    if (!upstream.ok) {
      return missing();
    }
    return new Response(upstream.body, {
      headers: {
        'Cache-Control': `public, max-age=${String(day)}, stale-while-revalidate=${String(30 * day)}`,
        'Content-Type': upstream.headers.get('Content-Type') ?? 'image/png',
      },
    });
  } catch {
    return missing();
  }
}

export const Route = createFileRoute('/api/favicon/$host')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const cache = await caches.open('favicon');
        const hit = await cache.match(request);
        if (hit) {
          return hit;
        }
        const response = await fetchFavicon(params.host);
        await cache.put(request, response.clone());
        return response;
      },
    },
  },
});
