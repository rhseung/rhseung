import { useMeasure } from '../svg/drawing-context';
import { Text } from '../svg/text';
import type { Colors } from '../theme/colors';
import { textStyles } from '../theme/text-styles';
import { header } from './frame';

interface CardTitleProps {
  colors: Colors;
  count: number | undefined;
  title: string;
  x: number;
  y: number;
}

export function CardTitle({ colors, count, title, x, y }: CardTitleProps) {
  const countX = x + useMeasure()(title, textStyles.heading) + header.countGap;
  return (
    <>
      <Text ink={colors.strong} style={textStyles.heading} x={x} y={y}>
        {title}
      </Text>
      {count === undefined ? null : (
        <Text ink={colors.subtle} style={textStyles.heading} x={countX} y={y}>
          {String(count)}
        </Text>
      )}
    </>
  );
}
