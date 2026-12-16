import { css, cva } from 'styled-system/css';
import type { Contribution } from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { contributionGrid, monthsEnding, phoneWeeks, weeks } from '../model/contribution-grid';

const cell = cva({
  base: { aspectRatio: '1', borderRadius: 'activity' },
  variants: {
    level: {
      0: { bg: 'bg.activity.0' },
      1: { bg: 'bg.activity.1' },
      2: { bg: 'bg.activity.2' },
      3: { bg: 'bg.activity.3' },
      4: { bg: 'bg.activity.4' },
    },
  },
});

const styles = {
  future: css({ aspectRatio: '1' }),
  grid: css({
    display: 'grid',
    gap: 'segment.gap',
    gridAutoColumns: '[minmax(0, 1fr)]',
    gridAutoFlow: 'column',
    gridTemplateRows: 'repeat(7, auto)',
    smDown: { gap: 'activity.compact' },
  }),
  hiddenOnPhone: css({ smDown: { display: 'none' } }),
  legend: css({
    alignItems: 'center',
    alignSelf: 'flex-end',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'activity.legend',
    smDown: { display: 'none' },
    textStyle: 'meta.c1',
  }),
  legendCell: css({ width: 'activity.legend' }),
  legendLess: css({ marginInlineEnd: 'xs' }),
  legendMore: css({ marginInlineStart: 'xs' }),
  months: css({
    color: 'text.neutral',
    display: 'flex',
    justifyContent: 'space-between',
    smDown: { display: 'none' },
    textStyle: 'meta.c1',
  }),
  root: css({ display: 'flex', flexDirection: 'column', gap: 'sm' }),
};

const levels = [0, 1, 2, 3, 4] as const;

export function ContributionGraph({ days }: { days: Contribution[] }) {
  const locale = getLocale();
  const { cells, end } = contributionGrid(days);
  const months = monthsEnding(end);
  const hiddenBefore = (weeks - phoneWeeks) * 7;

  return (
    <div className={styles.root}>
      {months.length > 0 ? (
        <div aria-hidden className={styles.months}>
          {months.map((month) => (
            <span key={month.toString()}>
              {month.toLocaleString(locale, { calendar: 'iso8601', month: 'short' })}
            </span>
          ))}
        </div>
      ) : null}
      <div aria-label={m.home_contributions_graph()} className={styles.grid} role="img">
        {cells.map((day, index) => {
          const phoneHidden = index < hiddenBefore ? styles.hiddenOnPhone : '';
          return day === 'future' ? (
            <span className={`${styles.future} ${phoneHidden}`} key={`future-${String(index)}`} />
          ) : (
            <span
              className={`${cell({ level: day.level })} ${phoneHidden}`}
              key={day.date || String(index)}
              title={day.date ? `${day.date}: ${String(day.count)}` : undefined}
            />
          );
        })}
      </div>
      <span aria-hidden className={styles.legend}>
        <span className={styles.legendLess}>{m.home_contributions_less()}</span>
        {levels.map((level) => (
          <span className={`${cell({ level })} ${styles.legendCell}`} key={level} />
        ))}
        <span className={styles.legendMore}>{m.home_contributions_more()}</span>
      </span>
    </div>
  );
}
