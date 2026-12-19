import { readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';

const source = 'node_modules/allo-font/fonts/webfonts/AlloVariable.woff2';
const target = 'src/shared/styles/numeric-font.gen.css';
const glyphs = '0123456789,.-+%';

const subset = await subsetFont(readFileSync(source), glyphs, {
  targetFormat: 'woff2',
  variationAxes: { opsz: 32, ROND: 100, wght: 700 },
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
