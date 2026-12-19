import { expect, test } from 'vite-plus/test';
import { z } from 'zod/mini';
import { filterParam } from '.';

test('a filter param drops empty or malformed values instead of failing the page', () => {
  const schema = z.object({ category: filterParam, q: filterParam });
  expect(schema.parse({ category: 'library', q: '' })).toEqual({
    category: 'library',
    q: undefined,
  });
  expect(schema.parse({ category: 3 })).toEqual({ category: undefined, q: undefined });
});
