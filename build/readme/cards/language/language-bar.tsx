import type { LanguageShare } from '../../stats/languages';
import { inkOn } from '../../svg/contrast';
import { useMeasure } from '../../svg/drawing-context';
import { squircle } from '../../svg/squircle';
import { Text } from '../../svg/text';
import type { Colors } from '../../theme/colors';
import { textStyles } from '../../theme/text-styles';
import { content } from '../frame';
import { bar, barLabel, segmentWidths } from './layout';

interface LanguageBarProps {
  colors: Colors;
  shares: LanguageShare[];
  top: number;
}

export function LanguageBar({ colors, shares, top }: LanguageBarProps) {
  const measure = useMeasure();
  const widths = segmentWidths(
    shares.map(({ share }) => share),
    content.width - bar.gap * (shares.length - 1),
  );
  const lefts = widths.map((_, index) =>
    widths.slice(0, index).reduce((x, width) => x + width + bar.gap, content.left),
  );
  const baseline = top + bar.height - barLabel.baselineInset;

  return (
    <g>
      {shares.map(({ color, name, share }, index) => {
        const width = widths[index] ?? 0;
        const x = lefts[index] ?? content.left;
        const ink = color ? inkOn(color) : colors.strong;
        const value = String(Math.round(share * 100));
        const valueWidth = measure(value, textStyles.figure);
        const unitWidth = measure('%', textStyles.figureUnit);
        const fits =
          barLabel.inset + valueWidth + barLabel.unitGap + unitWidth + barLabel.endInset <= width;
        return (
          <g key={name}>
            <path
              d={squircle({ height: bar.height, width, x, y: top }, bar.radius)}
              fill={color ?? colors.muted}
            />
            {fits ? (
              <>
                <Text ink={ink} style={textStyles.figure} x={x + barLabel.inset} y={baseline}>
                  {value}
                </Text>
                <Text
                  ink={ink}
                  style={textStyles.figureUnit}
                  x={x + barLabel.inset + valueWidth + barLabel.unitGap}
                  y={baseline}
                >
                  %
                </Text>
              </>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}
