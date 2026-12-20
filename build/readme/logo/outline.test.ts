import { expect, test } from 'vite-plus/test';
import { flipAndShift, union } from './outline';

test('glyph outlines move right by the pen position and flip to the downward SVG y axis', () => {
  expect(flipAndShift('M10,20L30,-40Q1.25,2,3,4Z', 100)).toBe('M110,-20L130,40Q101.3,-2,103,-4Z');
});

test('the logo box covers every glyph box', () => {
  expect(
    union([
      { bottom: 10, left: 0, right: 50, top: -700 },
      { bottom: 200, left: 40, right: 90, top: -500 },
    ]),
  ).toEqual({ bottom: 200, left: 0, right: 90, top: -700 });
});
