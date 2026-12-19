import { expect, test } from 'vite-plus/test';
import { legacyLocale, legacyPath } from './legacy';

test('old Astro addresses move to their new names', () => {
  expect(legacyPath('/blog')).toBe('/posts');
  expect(legacyPath('/blog/mac-settings')).toBe('/posts/mac-settings');
  expect(legacyPath('/blog/mac-settings/')).toBe('/posts/mac-settings');
  expect(legacyPath('/resume')).toBe('/career/resume');
  expect(legacyPath('/resume/print')).toBe('/career/resume');
  expect(legacyPath('/resume-en.pdf')).toBe('/career/resume');
  expect(legacyPath('/research/some-paper')).toBe('/research');
});

test('addresses that kept their name are left alone', () => {
  expect(legacyPath('/')).toBeUndefined();
  expect(legacyPath('/projects/rhseung-me')).toBeUndefined();
  expect(legacyPath('/research')).toBeUndefined();
  expect(legacyPath('/career')).toBeUndefined();
});

test('the old resume PDFs keep their language', () => {
  expect(legacyLocale('/resume-ko.pdf')).toBe('ko');
  expect(legacyLocale('/resume-en.pdf')).toBe('en');
  expect(legacyLocale('/resume')).toBeUndefined();
});
