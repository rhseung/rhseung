import { z } from 'zod/mini';

const longestSide = 2400;
const keepAsIs = new Set(['image/gif', 'image/svg+xml']);
const uploaded = z.object({ src: z.string() });

async function shrink(file: File): Promise<Blob> {
  if (keepAsIs.has(file.type)) {
    return file;
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height));
  const canvas = new OffscreenCanvas(
    Math.round(bitmap.width * scale),
    Math.round(bitmap.height * scale),
  );
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const webp = await canvas.convertToBlob({ quality: 0.86, type: 'image/webp' });
  return webp.size < file.size || scale < 1 ? webp : file;
}

export function imageFiles(list: FileList | null | undefined) {
  return [...(list ?? [])].filter((file) => file.type.startsWith('image/'));
}

export async function uploadImage(file: File) {
  const body = await shrink(file);
  const response = await fetch('/api/admin/media', {
    body,
    headers: { 'Content-Type': body.type },
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`upload failed with ${String(response.status)}`);
  }
  return uploaded.parse(await response.json()).src;
}
