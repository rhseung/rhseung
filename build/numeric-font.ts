import { readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';
import { allo } from './fonts';

const target = 'src/shared/styles/numeric-font.gen.css';

const subset = await subsetFont(readFileSync(allo.source), allo.glyphs, {
  targetFormat: 'woff2',
  variationAxes: allo.axes,
});

writeFileSync(
  target,
  `@font-face {
  font-display: block;
  font-family: 'Allo Numeric';
  font-weight: 700;
  src: url(data:font/woff2;base64,${subset.toString('base64')}) format('woff2');
}
`,
);
process.stdout.write(`numeric-font: ${String(subset.length)} bytes -> ${target}\n`);
