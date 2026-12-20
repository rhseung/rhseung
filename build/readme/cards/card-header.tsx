import { Icon } from '../svg/icon';
import { Text } from '../svg/text';
import type { Colors } from '../theme/colors';
import { textStyles } from '../theme/text-styles';
import { CardTitle } from './card-title';
import { content, header, pad } from './frame';

interface CardHeaderProps {
  caption: string;
  colors: Colors;
  count?: number;
  icon: string;
  title: string;
}

const baseline = pad + header.baseline;

export function CardHeader({ caption, colors, count, icon, title }: CardHeaderProps) {
  return (
    <g>
      <Icon ink={colors.text} name={icon} size={header.iconSize} x={content.left} y={pad} />
      <CardTitle
        colors={colors}
        count={count}
        title={title}
        x={content.left + header.titleInset}
        y={baseline}
      />
      <Text
        anchor="end"
        ink={colors.text}
        style={textStyles.caption}
        x={content.right}
        y={baseline}
      >
        {caption}
      </Text>
    </g>
  );
}
