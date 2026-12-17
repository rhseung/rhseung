import { expect, test } from 'vite-plus/test';
import { recordSave, recordTableOf } from './record';

const award = {
  date: { month: 5, year: 2025 },
  slug: 'mini-tex-corps',
  text: { en: { issuer: '', title: '' }, ko: { issuer: 'MSIT', title: '우승' } },
  wip: false,
};

test('a record needs a Korean title before it can be saved', () => {
  expect(recordSave.safeParse({ input: award, original: 'x', table: 'awards' }).success).toBe(true);
  const untitled = { ...award, text: { ...award.text, ko: { issuer: 'MSIT', title: ' ' } } };
  expect(recordSave.safeParse({ input: untitled, original: 'x', table: 'awards' }).success).toBe(
    false,
  );
});

test('career rows open positions unless they are awards', () => {
  expect(recordTableOf('research', undefined)).toBe('research');
  expect(recordTableOf('career', 'award')).toBe('awards');
  expect(recordTableOf('career', undefined)).toBe('positions');
});
