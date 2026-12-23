import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { css, cx } from 'styled-system/css';
import { m } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';
import { touchTarget } from '@/shared/ui/touch-target';
import { hueOptions } from '../../model/icon/hues';

const styles = {
  group: css({ display: 'grid', gridTemplateColumns: 'repeat(10, minmax(0, 1fr))' }),
  option: css({
    '&:focus-visible > span, &:hover > span': {
      boxShadow: '[0 0 0 2px {colors.bg.surface}, 0 0 0 4px {colors.border.neutral.strong}]',
    },
    '&[data-checked] > span': {
      boxShadow: '[0 0 0 2px {colors.bg.surface}, 0 0 0 4px {colors.text.neutral.strong}]',
    },
    cursor: 'pointer',
    display: 'grid',
    height: 'control',
    outline: 'none',
    placeItems: 'center',
  }),
  swatch: css({
    '&:not([data-scheme])': { bg: 'text.neutral' },
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    cornerShape: 'round',
    height: 'swatch',
    width: 'swatch',
  }),
};

export function HueSwatches({
  onChange,
  value,
}: {
  onChange: (hue: Hue | null) => void;
  value: Hue | null;
}) {
  return (
    <RadioGroup<Hue | null>
      aria-label={m.hue_label()}
      className={styles.group}
      onValueChange={onChange}
      value={value}
    >
      {hueOptions.map(({ hue, label }) => (
        <Radio.Root
          aria-label={label()}
          className={cx(styles.option, touchTarget)}
          key={hue ?? 'none'}
          title={label()}
          value={hue}
        >
          <span className={styles.swatch} data-scheme={hue ?? undefined} />
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
