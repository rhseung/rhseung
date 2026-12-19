import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { css, cx } from 'styled-system/css';
import FileTextIcon from '~icons/keyline-icons/file-text';
import type { Position, YearMonth } from '@/shared/db';
import { awards, positions } from '@/shared/db';
import { getLocale, m } from '@/shared/i18n';
import { mediaUrl } from '@/shared/lib/media';
import { isOngoing, periodLabel, yearMonthLabel } from '@/shared/lib/period';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { SectionHeading } from '@/shared/ui/section-heading';
import { section } from '../section';

const styles = {
  alias: css({
    color: 'text.neutral',
    marginInlineStart: 'sm',
    smDown: { display: 'block', marginBlockStart: 'segment.gap', marginInlineStart: 'none' },
    textStyle: 'career.alias',
  }),
  avatar: css({
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    boxShadow: 'ring',
    color: 'text.neutral',
    cornerShape: 'round',
    display: 'inline-grid',
    flex: 'none',
    height: 'avatar',
    justifyItems: 'center',
    overflow: 'hidden',
    textStyle: 'career.initial',
    width: 'avatar',
  }),
  avatarImage: css({ height: 'full', objectFit: 'contain', width: 'full' }),
  avatarPaper: css({ bg: 'bg.paper' }),
  award: css({
    _first: { paddingBlockStart: 'none' },
    _last: { boxShadow: 'none' },
    boxShadow: 'divider.bottom',
    columnGap: 'md',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    paddingBlock: 'heading',
    rowGap: 'xs',
    scrollMarginBlockStart: 'lg',
  }),
  awardMeta: css({ color: 'text.neutral', gridColumn: '1 / -1', textStyle: 'career.note' }),
  awardTitle: css({ color: 'text.neutral.strong', textStyle: 'career.award' }),
  date: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  dot: css({
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    cornerShape: 'round',
    display: 'inline-block',
    flex: 'none',
    height: 'dot',
    width: 'dot',
  }),
  head: css({
    alignItems: 'flex-end',
    display: 'flex',
    gap: 'md',
    justifyContent: 'space-between',
    smDown: { alignItems: 'flex-start', flexDirection: 'column' },
  }),
  item: css({
    _last: { paddingBlockEnd: 'none' },
    display: 'flex',
    flexDirection: 'column',
    gap: 'inner',
    paddingBlockEnd: 'career.job',
  }),
  line: css({ color: 'text.neutral', textStyle: 'career.line' }),
  lines: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'control.gap',
    listStyleType: 'disc',
    marginBlockStart: 'xs',
    paddingInlineStart: 'list',
  }),
  org: css({ alignItems: 'center', display: 'flex', gap: 'inner', minWidth: 'zero' }),
  orgName: css({ color: 'text.neutral.strong', textStyle: 'career.org' }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'career.job' }),
  role: css({ color: 'text.neutral', textStyle: 'career.note' }),
  section: css({
    boxShadow: 'divider.top',
    display: 'grid',
    gap: 'lg',
    gridTemplateColumns: 'token(sizes.rail) minmax(0, 1fr)',
    paddingBlock: 'xl',
    smDown: { gap: 'career.rail', gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  sectionTitle: css({ paddingBlockStart: 'xs', textStyle: 'caption.c1' }),
  summary: css({ color: 'text.neutral.strong', textStyle: 'career.line' }),
  top: css({
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'heading',
    justifyContent: 'space-between',
  }),
  when: css({
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    gap: 'dot',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
};

function splitOrg(org: string) {
  const match = /^(.*?) \((.*)\)$/.exec(org);
  return match?.[1] ? { alias: match[2], name: match[1] } : { alias: undefined, name: org };
}

function Org({ logo, org }: { logo: string | null; org: string }) {
  const { alias, name } = splitOrg(org);
  return (
    <div className={styles.org}>
      <span aria-hidden className={logo ? cx(styles.avatar, styles.avatarPaper) : styles.avatar}>
        {logo ? (
          <img alt="" className={styles.avatarImage} src={mediaUrl(logo)} />
        ) : (
          name.replace(/^GIST\s*/, '').slice(0, 1)
        )}
      </span>
      <h3 className={styles.orgName}>
        {name}
        {alias ? <small className={styles.alias}>{alias}</small> : null}
      </h3>
    </div>
  );
}

function When({ end, live, start }: { end: YearMonth | null; live: boolean; start: YearMonth }) {
  return (
    <span className={styles.when}>
      {live && isOngoing(end) ? (
        <span aria-label={m.now()} className={styles.dot} role="img" />
      ) : null}
      {periodLabel(start, end, {
        ongoing: true,
        planned: m.period_planned(),
        present: m.period_current(),
      })}
    </span>
  );
}

function PositionItem({ position }: { position: Position }) {
  const { achievements, org, role, summary } = position.text[getLocale()];
  return (
    <article className={styles.item}>
      <div className={styles.top}>
        <Org logo={position.logo} org={org} />
        <When end={position.end} live={position.kind === 'experience'} start={position.start} />
      </div>
      <span className={styles.role}>{role}</span>
      {summary ? <p className={styles.summary}>{summary}</p> : null}
      <ul className={styles.lines}>
        {achievements.map((line) => (
          <li className={styles.line} key={line}>
            {line}
          </li>
        ))}
      </ul>
    </article>
  );
}

function CareerSection({
  children,
  id,
  title,
}: {
  children: ReactNode;
  id: string;
  title: string;
}) {
  return (
    <section aria-labelledby={id} className={styles.section}>
      <h2 className={styles.sectionTitle} id={id}>
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}

export function CareerPage() {
  const locale = getLocale();
  const experience = positions.filter((position) => position.kind === 'experience');
  const education = positions.filter((position) => position.kind === 'education');
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <SectionHeading section={section} />
        <Button
          nativeButton={false}
          render={<Link to="/career/resume" />}
          size="tiny"
          variant="soft"
        >
          <FileTextIcon aria-hidden />
          {m.resume()}
        </Button>
      </header>
      {experience.length > 0 ? (
        <CareerSection id="career-experience" title={m.career_experience()}>
          {experience.map((position) => (
            <PositionItem key={position.slug} position={position} />
          ))}
        </CareerSection>
      ) : null}
      {education.length > 0 ? (
        <CareerSection id="career-education" title={m.career_education()}>
          {education.map((position) => (
            <PositionItem key={position.slug} position={position} />
          ))}
        </CareerSection>
      ) : null}
      {awards.length > 0 ? (
        <CareerSection id="career-awards" title={m.career_awards()}>
          {awards.map((award) => {
            const { issuer, summary, title } = award.text[locale];
            return (
              <div className={styles.award} id={`award-${award.slug}`} key={award.slug}>
                <b className={styles.awardTitle}>{title}</b>
                <span className={styles.date}>{yearMonthLabel(award.date)}</span>
                <span className={styles.awardMeta}>
                  {summary ? `${issuer}, ${summary}` : issuer}
                </span>
              </div>
            );
          })}
        </CareerSection>
      ) : null}
      {positions.length === 0 && awards.length === 0 ? (
        <EmptyState icon={section.icon}>{m.career_empty()}</EmptyState>
      ) : null}
    </div>
  );
}
