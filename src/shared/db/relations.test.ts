import { expect, test } from 'vite-plus/test';
import type { Relation } from './content-types';
import { relatedSlugs } from './relations';

const relations: Relation[] = [
  { fromSlug: 'pingpong', fromTable: 'projects', toSlug: 'ax-challenge', toTable: 'awards' },
  { fromSlug: 'renderer-post', fromTable: 'posts', toSlug: 'renderer', toTable: 'projects' },
  { fromSlug: 'renderer', fromTable: 'projects', toSlug: 'graphics-award', toTable: 'awards' },
];

test('a relation is found from either end', () => {
  expect(relatedSlugs(relations, { slug: 'pingpong', table: 'projects' }, 'awards')).toEqual([
    'ax-challenge',
  ]);
  expect(relatedSlugs(relations, { slug: 'ax-challenge', table: 'awards' }, 'projects')).toEqual([
    'pingpong',
  ]);
  expect(relatedSlugs(relations, { slug: 'renderer', table: 'projects' }, 'posts')).toEqual([
    'renderer-post',
  ]);
});

test('only entries of the requested table come back', () => {
  expect(relatedSlugs(relations, { slug: 'renderer', table: 'projects' }, 'awards')).toEqual([
    'graphics-award',
  ]);
  expect(relatedSlugs(relations, { slug: 'renderer', table: 'projects' }, 'notes')).toEqual([]);
});
