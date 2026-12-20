import { readFileSync } from 'node:fs';
import { Blob, Buffer, Face, Font, shape } from 'harfbuzzjs';
import subsetFont from 'subset-font';
import { bricolage } from '../../fonts';
import type { Box } from './outline';
import { flipAndShift, union } from './outline';

const wordmark = 'Rhseung';
const tracking = -0.03;
const width = 280;

export async function drawLogo(ink: string) {
  const instance = await subsetFont(readFileSync(bricolage.source), wordmark, {
    targetFormat: 'sfnt',
    variationAxes: bricolage.axes,
  });
  const face = new Face(new Blob(instance));
  const font = new Font(face);
  const buffer = new Buffer();
  buffer.addText(wordmark);
  buffer.guessSegmentProperties();
  shape(font, buffer);

  const glyphs = buffer.getGlyphInfos().map(({ codepoint }) => codepoint);
  const paths: string[] = [];
  const boxes: Box[] = [];
  let pen = 0;
  buffer.getGlyphPositions().forEach(({ xAdvance, xOffset }, index) => {
    const glyph = glyphs[index] ?? 0;
    const x = pen + xOffset;
    paths.push(flipAndShift(font.glyphToPath(glyph), x));
    const extents = font.glyphExtents(glyph);
    if (extents) {
      boxes.push({
        bottom: -(extents.yBearing + extents.height),
        left: x + extents.xBearing,
        right: x + extents.xBearing + extents.width,
        top: -extents.yBearing,
      });
    }
    pen += xAdvance + tracking * face.upem;
  });

  const box = union(boxes);
  const viewWidth = box.right - box.left;
  const viewHeight = box.bottom - box.top;
  const height = Math.round((width * viewHeight) / viewWidth);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box.left} ${box.top} ${viewWidth} ${viewHeight}" role="img" aria-label="${wordmark}"><path fill="${ink}" d="${paths.join('')}"/></svg>`;
}
