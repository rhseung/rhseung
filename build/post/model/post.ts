import { z } from 'zod/mini';
import { documentJson, normalized, parseDocument } from './document';
import { documentText } from './text';

const storedTags = z.array(z.string().check(z.minLength(1)));

export const editablePost = z.strictObject({
  body: documentJson,
  summary: z.string(),
  tags: storedTags,
  title: z.string().check(z.trim(), z.minLength(1)),
});

export type EditablePost = z.infer<typeof editablePost>;

export const postRow = z.object({
  body: z.string(),
  summary: z.string(),
  tags: z.string(),
  title: z.string(),
  updated_at: z.number(),
});

export type PostRow = z.infer<typeof postRow>;

export function editableOf({ body, summary, tags, title }: PostRow): EditablePost {
  return editablePost.parse({
    body: documentJson.parse(JSON.parse(body)),
    summary,
    tags: storedTags.parse(JSON.parse(tags)),
    title,
  });
}

export function samePost(a: EditablePost, b: EditablePost) {
  const comparable = (post: EditablePost) =>
    JSON.stringify([post.title, post.summary, post.tags, normalized(post.body)]);
  return comparable(a) === comparable(b);
}

export function postText({ body, summary, tags, title }: EditablePost) {
  return [
    `title: ${title}`,
    `summary: ${summary}`,
    `tags: ${tags.join(', ')}`,
    '',
    documentText(parseDocument(body)),
  ].join('\n');
}
