import { css } from 'styled-system/css';
import CalendarIcon from '~icons/keyline-icons/calendar';
import { linkKinds, research } from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { periodLabel } from '@/shared/lib/period';
import { Button } from '@/shared/ui/button';
import { DetailMeta } from '@/shared/ui/detail-meta';
import { EmptyState } from '@/shared/ui/empty-state';
import { SectionHeading } from '@/shared/ui/section-heading';
import { section } from '../section';

const styles = {
  count: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  head: css({ alignItems: 'baseline', display: 'flex', gap: 'heading' }),
  item: css({
    _last: { boxShadow: 'none' },
    boxShadow: 'divider.bottom',
    display: 'flex',
    flexDirection: 'column',
    gap: 'inner',
    paddingBlock: 'lg',
  }),
  links: css({ display: 'flex', flexWrap: 'wrap', gap: 'control.gap', paddingBlockStart: 'xs' }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
  role: css({ color: 'text.neutral', textStyle: 'body.b3' }),
  summary: css({ lineHeight: 'comfortable', textStyle: 'body.b3' }),
  title: css({ color: 'text.neutral.strong', textStyle: 'headline.h4' }),
};

export function ResearchPage() {
  const locale = getLocale();
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <SectionHeading section={section} />
        <span className={styles.count}>{research.length}</span>
      </header>
      {research.length === 0 ? (
        <EmptyState icon={section.icon}>{m.research_empty()}</EmptyState>
      ) : (
        <div>
          {research.map((item) => {
            const text = item.text[locale];
            return (
              <article className={styles.item} key={item.slug}>
                <h2 className={styles.title}>{text.title}</h2>
                <span className={styles.role}>
                  {m.site_name()}, {text.role}, {text.org}
                </span>
                <DetailMeta
                  items={[
                    {
                      icon: CalendarIcon,
                      id: 'period',
                      label: periodLabel(item.start, item.end, {
                        ongoing: !item.end,
                        present: m.period_present(),
                      }),
                    },
                  ]}
                />
                <p className={styles.summary}>{text.summary}</p>
                {item.links.length > 0 ? (
                  <div className={styles.links}>
                    {item.links.map(({ kind, url }) => (
                      <Button
                        key={url}
                        nativeButton={false}
                        render={<a href={url} rel="noreferrer" target="_blank" />}
                        size="tiny"
                        variant="soft"
                      >
                        {linkKinds.find(({ slug }) => slug === kind)?.label[locale] ?? kind}
                      </Button>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
