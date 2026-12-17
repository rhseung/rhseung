import { css, cva } from 'styled-system/css';
import { getLocale, m } from '@/shared/i18n';
import { Temporal } from '@/shared/lib/temporal';
import { createTooltipHandle, SharedTooltip, TooltipTrigger } from '@/shared/ui/tooltip';
import type { contributionGrid } from '../model/contribution-grid';
import { monthsEnding, phoneWeeks, weeks } from '../model/contribution-grid';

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

interface DayTip {
  count: number;
  date: string;
}

const tips = createTooltipHandle<DayTip>();

export function ContributionGraph({ grid }: { grid: ReturnType<typeof contributionGrid> }) {
  const locale = getLocale();
  const { cells, end } = grid;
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
            <TooltipTrigger
              className={`${cell({ level: day.level })} ${phoneHidden}`}
              closeDelay={0}
              delay={0}
              disabled={!day.date}
              handle={tips}
              key={day.date || String(index)}
              payload={{ count: day.count, date: day.date }}
              render={<span />}
            />
          );
        })}
      </div>
      <SharedTooltip handle={tips}>
        {({ count, date }) =>
          m.home_contributions_day({
            count: count.toLocaleString(locale),
            date: Temporal.PlainDate.from(date).toLocaleString(locale, {
              day: 'numeric',
              month: 'long',
              weekday: 'short',
            }),
          })
        }
      </SharedTooltip>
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
