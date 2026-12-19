export const mediaTypes = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/svg+xml': 'svg',
  'image/webp': 'webp',
} as const;

export type MediaType = keyof typeof mediaTypes;

export const mediaLimit = 20 * 1024 * 1024;

export function isMediaType(value: string): value is MediaType {
  return Object.hasOwn(mediaTypes, value);
}

export function mediaKey(digest: ArrayBuffer, type: MediaType) {
  const hex = [...new Uint8Array(digest)]
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  return `images/${hex}.${mediaTypes[type]}`;
}
