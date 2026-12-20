import { createContext, use } from 'react';
import type { SvgIcon } from '../../../src/shared/db/content-types';
import type { Family, Glyphs, Typesetter } from './typesetter';

export interface Drawing {
  glyphs: Glyphs;
  icons: Map<string, SvgIcon>;
  typesetter: Typesetter;
}

export const DrawingContext = createContext<Drawing | null>(null);

export function useDrawing() {
  const drawing = use(DrawingContext);
  if (!drawing) {
    throw new Error('readme: drawing outside renderSvg');
  }
  return drawing;
}

export function useMeasure() {
  return useDrawing().typesetter.width;
}

export function createGlyphs(): Glyphs {
  return { numeric: new Set(), sans: new Set() };
}

export function recordGlyphs(glyphs: Glyphs, family: Family, text: string) {
  for (const character of text) {
    glyphs[family].add(character);
  }
}
