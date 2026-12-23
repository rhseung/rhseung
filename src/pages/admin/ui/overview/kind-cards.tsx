import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import { adminKindOrder, adminKinds } from '../../model/kinds';
import type { AdminOverview } from '../../model/overview';

const styles = {
  card: css({
    _active: { transform: 'scale(0.98)' },
    bg: 'bg.scheme.deep',
    borderRadius: '3xl',
    color: 'text.on.scheme.deep',
    display: 'flex',
    flexDirection: 'column',
    height: 'mosaic.tile',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: 'mosaic.pad',
    paddingBlockStart: 'mosaic.iconTop',
    position: 'relative',
    stateLayer: 'solid',
    transitionDuration: 'press',
    transitionProperty: 'transform',
    transitionTimingFunction: 'out',
  }),
  count: css({ textBox: 'trim-both cap alphabetic', textStyle: 'numeric.display' }),
  grid: css({
    display: 'grid',
    gap: 'sm',
    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
    smDown: {
      '& > :last-child:nth-child(odd)': { gridColumn: 'span 2' },
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
  }),
  label: css({
    '& > svg': { flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'headline.h6',
  }),
  labelText: css({ textBox: 'trim-both cap alphabetic' }),
  watermark: css({
    '& > svg': { display: 'block', height: 'mosaic.mark', width: 'mosaic.mark' },
    insetBlockStart: 'mosaic.pad',
    insetInlineEnd: 'mosaic.pad',
    opacity: 'watermark',
    pointerEvents: 'none',
    position: 'absolute',
  }),
};

export function KindCards({ counts }: { counts: AdminOverview['counts'] }) {
  return (
    <nav className={styles.grid}>
      {adminKindOrder.map((kind) => {
        const { hue, icon: Icon, label } = adminKinds[kind];
        return (
          <Link
            className={styles.card}
            data-scheme={hue}
            key={kind}
            params={{ kind }}
            to="/admin/$kind"
          >
            <span aria-hidden className={styles.watermark}>
              <Icon />
            </span>
            <span className={styles.label}>
              <Icon aria-hidden />
              <span className={styles.labelText}>{label()}</span>
            </span>
            <span className={styles.count}>{counts[kind] ?? 0}</span>
          </Link>
        );
      })}
    </nav>
  );
}
