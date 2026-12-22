import type { JSONContent } from '@tiptap/core';
import { getSchema } from '@tiptap/core';
import type { Node } from '@tiptap/pm/model';
import { z } from 'zod/mini';
import { documentToTree } from '../../../src/shared/lib/document';
import { documentExtensions } from '../../../src/shared/lib/document/schema';

export const documentJson = z.custom<JSONContent>(
  (value) => typeof value === 'object' && value !== null,
);

const schema = getSchema(documentExtensions);

export function parseDocument(body: JSONContent): Node {
  const document = schema.nodeFromJSON(body);
  document.check();
  return document;
}

export function normalized(body: JSONContent) {
  return documentJson.parse(parseDocument(body).toJSON());
}

export async function checkRenders(body: JSONContent) {
  await documentToTree(normalized(body));
}
