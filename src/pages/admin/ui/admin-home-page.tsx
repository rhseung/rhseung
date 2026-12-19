import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import SquarePenIcon from '~icons/keyline-icons/square-pen';
import { m } from '@/shared/i18n';
import { dayLabel } from '@/shared/lib/period';
import { Temporal } from '@/shared/lib/temporal';
import { adminKindOrder, adminKinds } from '../model/kinds';
import type { AdminOverview, DeployState } from '../model/rows';
import { DeployBar } from './deploy-bar';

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
  heading: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'heading',
    textStyle: 'headline.h2',
  }),
  headingIcon: css({ color: 'text.neutral', height: 'icon.heading', width: 'icon.heading' }),
  label: css({
    '& > svg': { flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    display: 'inline-flex',
    gap: 'control.gap',
    textStyle: 'headline.h6',
  }),
  labelText: css({ textBox: 'trim-both cap alphabetic' }),
  list: css({
    bg: 'bg.card',
    borderRadius: 'lg',
    display: 'flex',
    flexDirection: 'column',
    padding: 'xs',
  }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'home.section' }),
  recentDate: css({
    color: 'text.neutral',
    fontVariantNumeric: 'tabular-nums',
    textStyle: 'meta.c1',
  }),
  recentIcon: css({ color: 'text.scheme', flex: 'none', height: 'icon', width: 'icon' }),
  recentTitle: css({
    '&[data-empty]': { color: 'text.placeholder' },
    color: 'text.neutral.strong',
    flex: '1',
    minWidth: 'zero',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textStyle: 'body.b2',
    whiteSpace: 'nowrap',
  }),
  row: css({
    alignItems: 'center',
    borderRadius: 'md',
    display: 'flex',
    gap: 'stack',
    paddingBlock: 'sm',
    paddingInline: 'stack',
    stateLayer: 'base',
  }),
  section: css({ display: 'flex', flexDirection: 'column', gap: 'md' }),
  sectionTitle: css({ color: 'text.neutral.strong', textStyle: 'headline.h6' }),
  watermark: css({
    '& > svg': { display: 'block', height: 'mosaic.mark', width: 'mosaic.mark' },
    insetBlockStart: 'mosaic.pad',
    insetInlineEnd: 'mosaic.pad',
    opacity: 'watermark',
    pointerEvents: 'none',
    position: 'absolute',
  }),
};

export function AdminHomePage({ overview }: { overview: AdminOverview & { deploy: DeployState } }) {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>
        <SquarePenIcon aria-hidden className={styles.headingIcon} />
        {m.admin_title()}
      </h1>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{m.admin_deploy_title()}</h2>
        <DeployBar deploy={overview.deploy} />
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{m.admin_content()}</h2>
        <div className={styles.grid}>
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
                <span className={styles.count}>{overview.counts[kind] ?? 0}</span>
              </Link>
            );
          })}
        </div>
      </section>
      {overview.recent.length > 0 ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{m.admin_recent()}</h2>
          <div className={styles.list}>
            {overview.recent.map((row) => {
              const { hue, icon: Icon } = adminKinds[row.kind];
              const content = (
                <>
                  <Icon aria-hidden className={styles.recentIcon} />
                  <span className={styles.recentTitle} data-empty={row.title ? undefined : ''}>
                    {row.title || m.editor_title_empty()}
                  </span>
                  <span className={styles.recentDate}>
                    {dayLabel(Temporal.Instant.fromEpochMilliseconds(row.updated))}
                  </span>
                </>
              );
              return (
                <Link
                  className={styles.row}
                  data-scheme={hue}
                  key={`${row.kind}/${row.award ? 'award/' : ''}${row.slug}`}
                  params={{ kind: row.kind, slug: row.slug }}
                  search={row.award ? { type: 'award' } : {}}
                  to="/admin/$kind/$slug"
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
