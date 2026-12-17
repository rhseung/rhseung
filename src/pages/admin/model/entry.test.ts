import { expect, test } from 'vite-plus/test';
import { saveInput } from './entry';

const body = { content: [{ type: 'paragraph' }], type: 'doc' };

function postWith(title: string) {
  return {
    input: { body, slug: 'hello', summary: '', tags: [], title, wip: true },
    kind: 'posts',
    original: 'hello',
  };
}

test('an entry without a title cannot be saved', () => {
  expect(saveInput.safeParse(postWith('')).success).toBe(false);
  expect(saveInput.safeParse(postWith('   ')).success).toBe(false);
  expect(saveInput.safeParse(postWith('Hello')).success).toBe(true);
});
