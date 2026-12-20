import { recordGlyphs, useDrawing } from './drawing-context';
import type { TextStyle } from './typesetter';
import { fontFamily } from './typesetter';

interface TextProps {
  anchor?: 'end' | 'start';
  children: string;
  ink: string;
  style: TextStyle;
  x: number;
  y: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function Text({ anchor = 'start', children, ink, style, x, y }: TextProps) {
  recordGlyphs(useDrawing().glyphs, style.family, children);
  return (
    <text
      fill={ink}
      fontFamily={fontFamily(style.family)}
      fontSize={style.size}
      fontWeight={style.weight}
      letterSpacing={style.tracking === undefined ? undefined : `${String(style.tracking)}em`}
      style={style.tabular ? { fontVariantNumeric: 'tabular-nums' } : undefined}
      textAnchor={anchor}
      x={round(x)}
      y={round(y)}
    >
      {children}
    </text>
  );
}
