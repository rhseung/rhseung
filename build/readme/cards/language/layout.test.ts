import { describe, expect, test } from 'vite-plus/test';
import { content } from '../frame';
import { bar, fitName, legendHeight, segmentWidths, verticalLayout } from './layout';

const measure = (text: string) => text.length * 8;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

describe('segmentWidths', () => {
  test('keeps the total width', () => {
    expect(sum(segmentWidths([0.6, 0.39, 0.01], 300))).toBeCloseTo(300);
  });

  test('gives a tiny share the minimum width', () => {
    expect(segmentWidths([0.999, 0.001], 300)[1]).toBe(bar.minWidth);
  });
});

describe('verticalLayout', () => {
  test('puts the same gap above and below the bar', () => {
    const { barTop, legendTop } = verticalLayout(6);
    const above = barTop - content.top;
    const below = legendTop - barTop - bar.height;
    expect(above).toBeCloseTo(below);
    expect(legendTop + legendHeight(6)).toBeCloseTo(content.bottom);
  });
});

describe('fitName', () => {
  test('shortens known long names', () => {
    expect(fitName(measure, 'Jupyter Notebook', 100)).toBe('Jupyter');
  });

  test('cuts a name that does not fit and marks it', () => {
    expect(fitName(measure, 'Objective-C++', 64)).toBe('Objec...');
    expect(measure(fitName(measure, 'Objective-C++', 64))).toBeLessThanOrEqual(64);
  });
});
