import { describe, expect, test } from 'vite-plus/test';
import { ink, white } from '../../../src/shared/styles/palette';
import { inkOn } from './contrast';

describe('inkOn', () => {
  test('writes dark ink on a light swatch', () => {
    expect(inkOn('#f1e05a')).toBe(ink);
  });

  test('writes white on a dark swatch', () => {
    expect(inkOn('#3178c6')).toBe(white);
  });
});
