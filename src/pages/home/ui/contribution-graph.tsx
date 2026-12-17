import { css } from 'styled-system/css';
import { getLocale, m } from '@/shared/i18n';
import { Temporal } from '@/shared/lib/temporal';
import { createTooltipHandle, SharedTooltip, TooltipTrigger } from '@/shared/ui/tooltip';
import type { contributionGrid } from '../model/contribution-grid';
import { monthsEnding, phoneWeeks, weeks } from '../model/contribution-grid';

const cell = css({
  '&[data-heat]': {
    bg: '[color-mix(in oklab, token(colors.bg.activity.4) calc(var(--heat) * 100%), token(colors.bg.activity.1))]',
  },
  aspectRatio: '1',
  bg: 'bg.activity.0',
  borderRadius: 'activity',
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
  months: css({
    color: 'text.neutral',
    display: 'flex',
    justifyContent: 'space-between',
    smDown: { display: 'none' },
    textStyle: 'meta.c1',
  }),
  root: css({ display: 'flex', flexDirection: 'column', gap: 'sm' }),
};

interface DayTip {
  count: number;
  date: string;
}

declare module 'react' {
  interface CSSProperties {
    '--heat'?: number;
  }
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
              className={`${cell} ${phoneHidden}`}
              closeDelay={0}
              data-heat={day.heat === undefined ? undefined : ''}
              delay={0}
              disabled={!day.date}
              handle={tips}
              key={day.date || String(index)}
              payload={{ count: day.count, date: day.date }}
              render={<span style={day.heat === undefined ? undefined : { '--heat': day.heat }} />}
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
    </div>
  );
}
