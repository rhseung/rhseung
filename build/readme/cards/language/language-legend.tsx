import type { LanguageShare } from '../../stats/languages';
import { useMeasure } from '../../svg/drawing-context';
import { squircle } from '../../svg/squircle';
import { Text } from '../../svg/text';
import type { Colors } from '../../theme/colors';
import { capHeight, textStyles } from '../../theme/text-styles';
import { content } from '../frame';
import { fitName, legend } from './layout';

interface LanguageLegendProps {
  colors: Colors;
  shares: LanguageShare[];
  top: number;
}

const columnWidth = (content.width - legend.columnGap * (legend.columns - 1)) / legend.columns;
const nameCap = textStyles.legend.size * capHeight;

export function LanguageLegend({ colors, shares, top }: LanguageLegendProps) {
  const measure = useMeasure();
  return (
    <g>
      {shares.map(({ color, name, share }, index) => {
        const left = content.left + (index % legend.columns) * (columnWidth + legend.columnGap);
        const baseline = top + nameCap + Math.floor(index / legend.columns) * legend.rowStep;
        const value = `${String(Math.round(share * 100))}%`;
        const room =
          columnWidth - legend.nameInset - measure(value, textStyles.legendValue) - legend.valueGap;
        const swatchTop = baseline - nameCap / 2 - legend.swatch / 2;
        return (
          <g key={name}>
            <path
              d={squircle(
                { height: legend.swatch, width: legend.swatch, x: left, y: swatchTop },
                legend.swatchRadius,
              )}
              fill={color ?? colors.muted}
            />
            <Text
              ink={colors.strong}
              style={textStyles.legend}
              x={left + legend.nameInset}
              y={baseline}
            >
              {fitName(measure, name, room)}
            </Text>
            <Text
              anchor="end"
              ink={colors.text}
              style={textStyles.legendValue}
              x={left + columnWidth}
              y={baseline}
            >
              {value}
            </Text>
          </g>
        );
      })}
    </g>
  );
}
