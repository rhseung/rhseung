import { expect, test } from 'vite-plus/test';
import type { NavSection } from './nav-section';
import { activeSection } from './nav-section';

const section = (id: string, path: NavSection['path']): NavSection => ({
  icon: () => null,
  id,
  keywords: [],
  label: () => id,
  order: 0,
  path,
});
const sections = [section('home', '/'), section('note', '/notes'), section('career', '/career')];

test('the longest matching path owns the page', () => {
  expect(activeSection(sections, '/notes/linear-algebra')?.id).toBe('note');
  expect(activeSection(sections, '/career')?.id).toBe('career');
});

test('a page outside every section falls back to home', () => {
  expect(activeSection(sections, '/')?.id).toBe('home');
  expect(activeSection(sections, '/notesy')?.id).toBe('home');
});
