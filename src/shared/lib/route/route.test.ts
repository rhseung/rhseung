import { isNotFound } from '@tanstack/react-router';
import { expect, test } from 'vite-plus/test';
import { notFoundError } from '.';

test('the router still reads the thrown error as not found', () => {
  const error = notFoundError();
  expect(error).toBeInstanceOf(Error);
  expect(isNotFound(error)).toBe(true);
});
