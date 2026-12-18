import { expect, test } from 'vite-plus/test';
import { keyCompletions } from './keys';

test('only the key name being typed is completed', () => {
  expect(keyCompletions('cmd sh')).toEqual(['shift']);
  expect(keyCompletions('c')).toEqual(['caps', 'cmd', 'ctrl']);
});

test('a finished name, a trailing space or a plain letter offers nothing', () => {
  expect(keyCompletions('cmd')).toEqual([]);
  expect(keyCompletions('cmd ')).toEqual([]);
  expect(keyCompletions('cmd x')).toEqual([]);
});
