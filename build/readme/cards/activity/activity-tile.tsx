import { deepColor } from '../../../../src/shared/styles/palette';
import { Icon } from '../../svg/icon';
import type { Box } from '../../svg/squircle';
import { squircle } from '../../svg/squircle';
import { Text } from '../../svg/text';
import { onDeep, watermarkOpacity } from '../../theme/colors';
import { textStyles } from '../../theme/text-styles';
import { tile } from './layout';
import type { ActivityTileSpec } from './tiles';

interface ActivityTileProps {
  box: Box;
  spec: ActivityTileSpec;
  value: number;
}

export function ActivityTile({ box: { height, width, x, y }, spec, value }: ActivityTileProps) {
  return (
    <g>
      <path d={squircle({ height, width, x, y }, tile.radius)} fill={deepColor(spec.hue)} />
      <g opacity={watermarkOpacity}>
        <Icon
          ink={onDeep.watermark}
          name={spec.icon}
          size={tile.watermark}
          x={x + width - tile.watermarkInset - tile.watermark}
          y={y + (height - tile.watermark) / 2}
        />
      </g>
      <Icon
        ink={onDeep.icon}
        name={spec.icon}
        size={tile.iconSize}
        x={x + tile.inset}
        y={y + tile.iconTop}
      />
      <Text
        ink={onDeep.label}
        style={textStyles.tileLabel}
        x={x + tile.inset + tile.labelInset}
        y={y + tile.labelBaseline}
      >
        {spec.label}
      </Text>
      <Text
        ink={onDeep.value}
        style={textStyles.figure}
        x={x + tile.inset}
        y={y + height - tile.valueBaselineInset}
      >
        {value.toLocaleString('en-US')}
      </Text>
    </g>
  );
}
