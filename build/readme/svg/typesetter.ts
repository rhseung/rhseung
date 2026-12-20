import { readFileSync } from 'node:fs';
import { Blob, Buffer, Face, Feature, Font, shape, Variation } from 'harfbuzzjs';
import subsetFont from 'subset-font';
import { allo, pretendard } from '../../fonts';

const families = {
  numeric: 'Readme Numeric',
  sans: 'Readme Sans',
} as const;

export type Family = keyof typeof families;

export interface TextStyle {
  family: Family;
  size: number;
  tabular?: boolean;
  tracking?: number;
  weight: number;
}

export type Glyphs = Record<Family, Set<string>>;

export interface Typesetter {
  fontFaces: (glyphs: Glyphs) => Promise<string>;
  width: (text: string, style: TextStyle) => number;
}

const printable = String.fromCharCode(...Array.from({ length: 95 }, (_, index) => index + 32));

function shaper(bytes: Uint8Array) {
  const face = new Face(new Blob(bytes));
  return { face, font: new Font(face) };
}

export async function createTypesetter(): Promise<Typesetter> {
  const sources = {
    numeric: readFileSync(allo.source),
    sans: readFileSync(pretendard.source),
  };
  const shapers = {
    numeric: shaper(
      await subsetFont(sources.numeric, allo.glyphs, {
        targetFormat: 'sfnt',
        variationAxes: allo.axes,
      }),
    ),
    sans: shaper(await subsetFont(sources.sans, printable, { targetFormat: 'sfnt' })),
  };

  function width(text: string, style: TextStyle) {
    const { face, font } = shapers[style.family];
    font.setVariations([new Variation('wght', style.weight)]);
    const buffer = new Buffer();
    buffer.addText(text);
    buffer.guessSegmentProperties();
    shape(font, buffer, style.tabular ? [new Feature('tnum', 1)] : []);
    const advance = buffer.getGlyphPositions().reduce((sum, { xAdvance }) => sum + xAdvance, 0);
    return (advance / face.upem) * style.size + (style.tracking ?? 0) * style.size * text.length;
  }

  async function fontFace(family: Family, glyphs: Set<string>) {
    const subset = await subsetFont(sources[family], [...glyphs].join(''), {
      targetFormat: 'woff2',
      ...(family === 'numeric' && { variationAxes: allo.axes }),
    });
    const weight = family === 'numeric' ? String(allo.axes.wght) : pretendard.weights;
    return `@font-face{font-family:'${families[family]}';font-weight:${weight};src:url(data:font/woff2;base64,${subset.toString('base64')}) format('woff2')}`;
  }

  async function fontFaces(glyphs: Glyphs) {
    const faces = await Promise.all(
      (['sans', 'numeric'] as const).flatMap((family) =>
        glyphs[family].size > 0 ? [fontFace(family, glyphs[family])] : [],
      ),
    );
    return faces.join('');
  }

  return { fontFaces, width };
}

export function fontFamily(family: Family) {
  return `'${families[family]}', sans-serif`;
}
