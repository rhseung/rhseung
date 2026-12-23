import { expect, test } from 'vite-plus/test';
import {
  addItem,
  moveItem,
  patchItem,
  removeItem,
  startEdit,
  toSave,
  undoRemoval,
  usesOf,
} from './draft';

function item(slug: string, used: number) {
  return { hue: null, icon: 'keyline-icons:box', label: { en: slug, ko: slug }, slug, used };
}

const start = startEdit([item('lab', 3), item('library', 2), item('service', 0)]);

function keys(edit: typeof start) {
  return edit.items.map(({ key }) => key);
}

test('uses follow an item through a chain of moves', () => {
  const edit = removeItem(removeItem(start, 'lab', 'library'), 'library', 'service');
  expect(usesOf(edit, 'service')).toBe(5);
  expect(toSave(edit, 'category').moves).toEqual({ lab: 'service', library: 'service' });
});

test('undo puts the last removed item back in its place with its uses', () => {
  const edit = undoRemoval(removeItem(removeItem(start, 'lab', 'library'), 'library', 'service'));
  expect(keys(edit)).toEqual(['library', 'service']);
  expect(usesOf(edit, 'library')).toBe(5);
  expect(keys(undoRemoval(edit))).toEqual(['lab', 'library', 'service']);
});

test('a new item gets a free slug from its English name', () => {
  const named = patchItem(addItem(start, 'a'), 'a', { label: { en: 'Lab!', ko: '새 실험' } });
  const edit = addItem(removeItem(named, 'lab', 'a'), 'b');
  const { items, moves } = toSave(edit, 'category');
  expect(items.map(({ slug }) => slug)).toEqual(['library', 'service', 'lab-2', 'category']);
  expect(moves).toEqual({ lab: 'lab-2' });
});

test('an item can be reordered', () => {
  expect(keys(moveItem(start, 0, 2))).toEqual(['library', 'service', 'lab']);
});
