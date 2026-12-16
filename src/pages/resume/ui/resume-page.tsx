import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { css } from 'styled-system/css';
import type { YearMonth } from '@/shared/db';
import { awards, positions, projects } from '@/shared/db';
import type { Locale } from '@/shared/i18n';
import { getLocale, locales, m } from '@/shared/i18n';
import { yearMonthLabel } from '@/shared/lib/period';
import { Button } from '@/shared/ui/button';
import { Segmented } from '@/shared/ui/segmented';

const languageNames: Record<Locale, string> = { en: 'English', ko: '한국어' };

const styles = {
  back: css({
    _hover: { textDecorationColor: 'currentColor' },
    alignSelf: 'flex-start',
    color: 'text.neutral',
    marginBlockEnd: 'sm',
    textDecorationColor: 'text.neutral/40',
    textDecorationLine: 'underline',
    textDecorationThickness: '0.075em',
    textStyle: 'meta.c1',
    textUnderlineOffset: '0.22em',
  }),
  bar: css({
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'stack',
    justifyContent: 'space-between',
    width: 'full',
  }),
  bullets: css({
    gridColumn: '1 / -1',
    listStyleType: 'disc',
    marginBlockStart: 'segment.gap',
    paddingInlineStart: 'md',
  }),
  cols: css({
    columnGap: 'resume.cols',
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)', rowGap: 'resume.gap.compact' },
  }),
  date: css({ color: 'text.paper.muted', textStyle: 'resume.date', whiteSpace: 'nowrap' }),
  foot: css({
    color: 'text.paper.muted',
    display: 'flex',
    justifyContent: 'space-between',
    marginBlockStart: 'auto',
    textStyle: 'resume.foot',
  }),
  label: css({
    boxShadow: '[inset 0 -1px 0 {colors.border.paper}]',
    color: 'text.paper.muted',
    marginBlockEnd: 'resume.labelGap',
    paddingBlockEnd: 'resume.label',
    textStyle: 'resume.label',
  }),
  links: css({
    alignItems: 'flex-end',
    color: 'text.paper.muted',
    display: 'flex',
    flexDirection: 'column',
    gap: 'segment.gap',
    smDown: { alignItems: 'flex-start' },
    textStyle: 'resume.date',
  }),
  name: css({ textStyle: 'resume.name' }),
  note: css({ color: 'text.paper.muted', gridColumn: '1 / -1', textStyle: 'resume.note' }),
  page: css({ alignItems: 'center', display: 'flex', flexDirection: 'column', gap: 'row' }),
  paper: css({
    _dark: { brightness: '0.92', filter: 'auto' },
    '@media print': {
      aspectRatio: 'auto',
      borderRadius: 'none',
      boxShadow: 'none',
      minHeight: 'a4.height',
      printColorAdjust: 'exact',
      width: 'a4.width',
    },
    aspectRatio: '210 / 297',
    bg: 'bg.paper',
    borderRadius: 'indicator',
    boxShadow: 'lift',
    color: 'text.paper',
    display: 'flex',
    flexDirection: 'column',
    gap: 'resume.gap',
    paddingBlockEnd: 'resume.end',
    paddingBlockStart: 'resume.paper',
    paddingInline: 'resume.paper',
    smDown: {
      aspectRatio: 'auto',
      gap: 'resume.gap.compact',
      paddingBlockEnd: 'resume.compact.end',
      paddingBlockStart: 'resume.compact.top',
      paddingInline: 'resume.compact.x',
    },
    width: 'full',
  }),
  role: css({ color: 'text.paper.muted', fontSize: 'resume.body' }),
  row: css({
    '@media print': { breakInside: 'avoid' },
    columnGap: 'md',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    paddingBlock: 'resume.row',
    rowGap: 'segment.gap',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  title: css({ textStyle: 'resume.title' }),
  top: css({
    alignItems: 'flex-end',
    display: 'flex',
    gap: 'lg',
    justifyContent: 'space-between',
    smDown: { alignItems: 'flex-start', flexDirection: 'column', gap: 'stack' },
  }),
  who: css({ display: 'flex', flexDirection: 'column', gap: 'control.gap' }),
};

function span(start: YearMonth, end: YearMonth | null, locale: Locale) {
  return `${yearMonthLabel(start)} - ${end ? yearMonthLabel(end) : m.resume_present({}, { locale })}`;
}

export function ResumePage() {
  const [locale, setLocale] = useState<Locale>(getLocale());
  const experience = positions.filter((position) => position.kind === 'experience');
  const education = positions.filter((position) => position.kind === 'education');
  const pinned = projects.filter((project) => project.pinned);

  return (
    <div className={styles.page}>
      <Link className={styles.back} data-print-hide="" to="/career">
        ← {m.section_career()}
      </Link>
      <div className={styles.bar} data-print-hide="">
        <Segmented
          aria-label={m.resume_language()}
          items={locales.map((value) => ({ label: languageNames[value], value }))}
          onValueChange={setLocale}
          value={locale}
        />
        <Button onClick={() => window.print()} size="tiny" variant="soft">
          {m.resume_print()}
        </Button>
      </div>

      <article aria-label={m.resume_paper()} className={styles.paper} lang={locale}>
        <header className={styles.top}>
          <div className={styles.who}>
            <h1 className={styles.name}>{m.site_name({}, { locale })}</h1>
            <span className={styles.role}>{m.resume_headline({}, { locale })}</span>
          </div>
          <div className={styles.links}>
            <span>rhseung.me</span>
            <span>github.com/rhseung</span>
          </div>
        </header>

        <section>
          <h2 className={styles.label}>{m.resume_experience({}, { locale })}</h2>
          {experience.map((job) => {
            const text = job.text[locale];
            return (
              <div className={styles.row} key={job.slug}>
                <b className={styles.title}>
                  {text.org}, {text.role}
                </b>
                <span className={styles.date}>{span(job.start, job.end, locale)}</span>
                <ul className={styles.bullets}>
                  {text.achievements.map((line) => (
                    <li className={styles.note} key={line}>
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        {pinned.length > 0 ? (
          <section>
            <h2 className={styles.label}>{m.resume_projects({}, { locale })}</h2>
            {pinned.map((project) => (
              <div className={styles.row} key={project.slug}>
                <b className={styles.title}>{project.title[locale]}</b>
                <span className={styles.date}>{span(project.start, project.end, locale)}</span>
                <span className={styles.note}>{project.summary[locale]}</span>
              </div>
            ))}
          </section>
        ) : null}

        <div className={styles.cols}>
          <section>
            <h2 className={styles.label}>{m.resume_education({}, { locale })}</h2>
            {education.map((school) => {
              const text = school.text[locale];
              return (
                <div className={styles.row} key={school.slug}>
                  <b className={styles.title}>{text.org}</b>
                  <span className={styles.date}>{span(school.start, school.end, locale)}</span>
                  <span className={styles.note}>{text.role}</span>
                  {text.achievements.length > 0 ? (
                    <ul className={styles.bullets}>
                      {text.achievements.map((line) => (
                        <li className={styles.note} key={line}>
                          {line}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </section>
          <section>
            <h2 className={styles.label}>{m.resume_awards({}, { locale })}</h2>
            {awards.map((award) => (
              <div className={styles.row} key={award.slug}>
                <b className={styles.title}>{award.text[locale].title}</b>
                <span className={styles.date}>{yearMonthLabel(award.date)}</span>
                <span className={styles.note}>{award.text[locale].issuer}</span>
              </div>
            ))}
          </section>
        </div>

        <footer className={styles.foot}>
          <span>rhseung.me/career/resume</span>
        </footer>
      </article>
    </div>
  );
}
