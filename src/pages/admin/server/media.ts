import { env } from 'cloudflare:workers';
import { isMediaType, mediaKey, mediaLimit } from '../model/media';
import { isAdmin } from './auth';

const immutable = 'public, max-age=31536000, immutable';

function refuse(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

export async function uploadMedia(request: Request) {
  if (!(await isAdmin())) {
    return refuse(403, 'admin access required');
  }
  const type = request.headers.get('Content-Type') ?? '';
  if (!isMediaType(type)) {
    return refuse(415, 'unsupported media type');
  }
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength === 0 || bytes.byteLength > mediaLimit) {
    return refuse(413, 'file too large');
  }
  const key = mediaKey(await crypto.subtle.digest('SHA-256', bytes), type);
  await env.MEDIA.put(key, bytes, { httpMetadata: { cacheControl: immutable, contentType: type } });
  const origin = import.meta.env.DEV ? '/api/media' : env.MEDIA_ORIGIN;
  return Response.json({ src: `${origin}/${key}` });
}

export async function readLocalMedia(key: string) {
  if (!import.meta.env.DEV) {
    return new Response(null, { status: 404 });
  }
  const object = await env.MEDIA.get(key);
  if (!object) {
    return new Response(null, { status: 404 });
  }
  return new Response(object.body, {
    headers: {
      'Cache-Control': immutable,
      'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
    },
  });
}
