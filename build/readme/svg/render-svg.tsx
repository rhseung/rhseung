import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SvgIcon } from '../../../src/shared/db/content-types';
import { createGlyphs, DrawingContext } from './drawing-context';
import type { Typesetter } from './typesetter';

interface Canvas {
  height: number;
  icons: Map<string, SvgIcon>;
  typesetter: Typesetter;
  width: number;
}

export async function renderSvg(node: ReactNode, { height, icons, typesetter, width }: Canvas) {
  const glyphs = createGlyphs();
  const body = renderToStaticMarkup(
    <DrawingContext value={{ glyphs, icons, typesetter }}>{node}</DrawingContext>,
  );
  const fonts = await typesetter.fontFaces(glyphs);
  const size = `width="${String(width)}" height="${String(height)}" viewBox="0 0 ${String(width)} ${String(height)}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size}><style>${fonts}</style>${body}</svg>`;
}
