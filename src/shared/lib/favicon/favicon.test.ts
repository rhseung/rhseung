import { expect, test } from 'vite-plus/test';
import { faviconHost, faviconSource } from '.';

test('a favicon is looked up by the bare host of an external link', () => {
  expect(faviconHost('https://www.raycast.com/blog?x=1')).toBe('www.raycast.com');
  expect(faviconHost('/posts/a')).toBeUndefined();
  expect(faviconHost(undefined)).toBeUndefined();
});

test('hosts that could smuggle a path or query are refused', () => {
  expect(faviconSource('example.com')).toContain('domain=example.com');
  expect(faviconSource('example.com&sz=1')).toBeUndefined();
  expect(faviconSource('localhost')).toBeUndefined();
});
