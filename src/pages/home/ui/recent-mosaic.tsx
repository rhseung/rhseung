import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { css, cx } from 'styled-system/css';
import type { SectionDefinition } from '@/shared/config/registries/section';
import { pageWidth } from '@/shared/styles/layout';
import type { Grid, Placement } from '../model/mosaic';
import { fit } from '../model/mosaic-tree';
import type { RecentEntry, RecentKind } from '../model/recent';

const gap = 8;
const padding = 12;
const cellHeight = 84;
const phoneWidth = 350;

function grid(width: number, cols: number, maxTile: Grid['maxTile']): Grid {
  return {
    cellHeight,
    cellWidth: (width - gap * (cols - 1)) / cols,
    cols,
    gap,
    maxTile,
    padding,
    rows: [2],
  };
}

const desktop = grid(pageWidth, 4, { h: 2, w: 3 });
const phone = grid(phoneWidth, 2, { h: 2, w: 2 });

const styles = {
  body: css({ display: 'flex', flexDirection: 'column', gap: 'control.gap', position: 'relative' }),
  card: css({
    _active: { transform: 'scale(0.98)' },
    borderRadius: 'card',
    color: 'text.on.scheme.deep',
    display: 'flex',
    flexDirection: 'column',
    height: 'full',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: 'stack',
    stateLayer: 'solid',
    transitionDuration: 'press',
    transitionProperty: 'transform',
    transitionTimingFunction: 'out',
  }),
  cell: css({ bg: 'bg.scheme.deep', borderRadius: 'card', minWidth: 'zero' }),
  desktop: css({
    display: 'grid',
    gap: 'sm',
    gridAutoRows: '[token(sizes.mosaic.cell)]',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    smDown: { display: 'none' },
  }),
  meta: css({
    '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    display: 'inline-flex',
    gap: 'control.gap',
    opacity: 'muted',
    position: 'relative',
    textStyle: 'meta.c1',
  }),
  phone: css({
    display: 'none',
    gap: 'sm',
    gridAutoRows: '[token(sizes.mosaic.cell)]',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    smDown: { display: 'grid' },
  }),
  summary: css({
    lineClamp: '2',
    opacity: 'muted',
    textStyle: 'mosaic.summary',
  }),
  title: css({ overflowWrap: 'normal', textStyle: 'mosaic.title' }),
  titleFirst: css({ letterSpacing: 'h3' }),
  watermark: css({
    '& > svg': { display: 'block', height: 'mosaic.mark', width: 'mosaic.mark' },
    insetBlockStart: 'stack',
    insetInlineEnd: 'stack',
    opacity: 'watermark',
    pointerEvents: 'none',
    position: 'absolute',
  }),
  watermarkFirst: css({
    '& > svg': { height: 'mosaic.markFirst', width: 'mosaic.markFirst' },
    insetBlockStart: 'mosaic.markInset',
    insetInlineEnd: 'md',
  }),
};

function area({ tile }: Placement) {
  return `${String(tile.row + 1)} / ${String(tile.col + 1)} / ${String(tile.row + 1 + tile.h)} / ${String(tile.col + 1 + tile.w)}`;
}

function CardLink({ children, entry }: { children: ReactNode; entry: RecentEntry }) {
  if (entry.kind === 'post') {
    return (
      <Link className={styles.card} params={{ slug: entry.slug }} to="/posts/$slug">
        {children}
      </Link>
    );
  }
  if (entry.kind === 'project') {
    return (
      <Link className={styles.card} params={{ slug: entry.slug }} to="/projects/$slug">
        {children}
      </Link>
    );
  }
  return (
    <Link className={styles.card} to="/career">
      {children}
    </Link>
  );
}

function Card({
  entry,
  first,
  placement,
  section,
}: {
  entry: RecentEntry;
  first: boolean;
  placement: Placement;
  section: SectionDefinition;
}) {
  const Icon = section.icon;
  return (
    <div
      className={styles.cell}
      data-scheme={section.hue}
      style={{ fontSize: `${String(placement.titleSize)}px`, gridArea: area(placement) }}
    >
      <CardLink entry={entry}>
        <span aria-hidden className={cx(styles.watermark, first && styles.watermarkFirst)}>
          <Icon />
        </span>
        <span className={styles.meta}>
          <Icon aria-hidden />
          {entry.date}
        </span>
        <span className={styles.body}>
          <span className={cx(styles.title, first && styles.titleFirst)}>
            {entry.title.replaceAll('-', '‑')}
          </span>
          {first && entry.summary ? <span className={styles.summary}>{entry.summary}</span> : null}
        </span>
      </CardLink>
    </div>
  );
}

function Mosaic({
  className,
  entries,
  layout,
  sections,
}: {
  className: string;
  entries: RecentEntry[];
  layout: Grid;
  sections: Record<RecentKind, SectionDefinition>;
}) {
  const placements = fit(
    entries.map((entry) => ({
      hasPhoto: false,
      key: `${entry.kind}:${entry.slug}`,
      title: entry.title,
    })),
    layout,
  );
  return (
    <div className={className}>
      {placements.map((placement, index) => {
        const entry = entries[index];
        return entry ? (
          <Card
            entry={entry}
            first={index === 0}
            key={`${entry.kind}:${entry.slug}`}
            placement={placement}
            section={sections[entry.kind]}
          />
        ) : null;
      })}
    </div>
  );
}

export function RecentMosaic({
  entries,
  sections,
}: {
  entries: RecentEntry[];
  sections: Record<RecentKind, SectionDefinition>;
}) {
  return (
    <>
      <Mosaic className={styles.desktop} entries={entries} layout={desktop} sections={sections} />
      <Mosaic className={styles.phone} entries={entries} layout={phone} sections={sections} />
    </>
  );
}
