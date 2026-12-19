import { useNavigate, useRouter } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import BriefcaseIcon from '~icons/keyline-icons/briefcase';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import EyeIcon from '~icons/keyline-icons/eye';
import EyeOffIcon from '~icons/keyline-icons/eye-off';
import GraduationCapIcon from '~icons/keyline-icons/graduation-cap';
import { m } from '@/shared/i18n';
import { DetailLayout } from '@/shared/ui/detail-layout';
import { Field, TextArea, TextField } from '@/shared/ui/form';
import { Menu } from '@/shared/ui/menu';
import { Segmented } from '@/shared/ui/segmented';
import { adminKinds } from '../model/kinds';
import type { AdminRecord, AwardRecord, PositionRecord, ResearchRecord } from '../model/record';
import type { RecordKind } from '../model/record';
import { recordTitle, recordUntitled } from '../model/record';
import type { RecordContext } from '../server/functions';
import { deleteAdminRecord, saveAdminRecord } from '../server/functions';
import { EditBar } from './edit-bar';
import { historyScope, useEditHistory } from './edit-history';
import { ImageField } from './image-field';
import { fieldStyles, LineField } from './line-field';
import { LinksField } from './links-field';
import type { SlugProblem } from './meta-fields';
import { metaItem, metaRow, MonthField, PeriodField, Remove, Slug, Toggle } from './meta-fields';
import type { SaveStatus } from './save-status';
import { Status } from './save-status';

type Locale = 'en' | 'ko';

const styles = {
  body: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
  header: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'post.head',
    marginBlockEnd: 'detail.block',
    smDown: { gap: 'stack' },
  }),
  locale: css({ alignSelf: 'flex-start' }),
  pair: css({
    display: 'grid',
    gap: 'md',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  scope: css({ display: 'contents' }),
};

function Labeled({ children, hint, label }: { children: ReactNode; hint?: string; label: string }) {
  return (
    <Field.Root>
      <Field.Label>{label}</Field.Label>
      {children}
      {hint ? <Field.Hint>{hint}</Field.Hint> : null}
    </Field.Root>
  );
}

function withText<R extends AdminRecord>(
  record: R,
  locale: Locale,
  patch: Partial<R['text'][Locale]>,
): R {
  return { ...record, text: { ...record.text, [locale]: { ...record.text[locale], ...patch } } };
}

function subtitleOf(record: AdminRecord, locale: Locale) {
  switch (record.table) {
    case 'awards': {
      return record.text[locale].issuer;
    }
    case 'positions': {
      return record.text[locale].org;
    }
    case 'research': {
      return record.text[locale].summary;
    }
  }
}

function retitled(record: AdminRecord, locale: Locale, title: string): AdminRecord {
  return record.table === 'positions'
    ? withText(record, locale, { role: title })
    : withText(record, locale, { title });
}

function resubtitled(record: AdminRecord, locale: Locale, value: string): AdminRecord {
  switch (record.table) {
    case 'awards': {
      return withText(record, locale, { issuer: value });
    }
    case 'positions': {
      return withText(record, locale, { org: value });
    }
    case 'research': {
      return withText(record, locale, { summary: value });
    }
  }
}

function saveRequest(record: AdminRecord, original: string) {
  switch (record.table) {
    case 'awards': {
      const { table, ...input } = record;
      return { input, original, table };
    }
    case 'positions': {
      const { table, ...input } = record;
      const clean = (text: PositionRecord['text'][Locale]) => ({
        ...text,
        achievements: text.achievements.filter((line) => line.trim() !== ''),
      });
      return {
        input: { ...input, text: { en: clean(input.text.en), ko: clean(input.text.ko) } },
        original,
        table,
      };
    }
    case 'research': {
      const { table, ...input } = record;
      return { input, original, table };
    }
  }
}

function ResearchBody({
  locale,
  onChange,
  record,
}: {
  locale: Locale;
  onChange: (next: ResearchRecord) => void;
  record: ResearchRecord;
}) {
  const text = record.text[locale];
  return (
    <div className={styles.pair}>
      <Labeled label={m.editor_org()}>
        <TextField
          onChange={(event) => onChange(withText(record, locale, { org: event.target.value }))}
          placeholder={m.editor_org()}
          value={text.org}
        />
      </Labeled>
      <Labeled label={m.editor_role()}>
        <TextField
          onChange={(event) => onChange(withText(record, locale, { role: event.target.value }))}
          placeholder={m.editor_role()}
          value={text.role}
        />
      </Labeled>
    </div>
  );
}

function PositionBody({
  locale,
  onChange,
  record,
}: {
  locale: Locale;
  onChange: (next: PositionRecord) => void;
  record: PositionRecord;
}) {
  const text = record.text[locale];
  return (
    <div className={styles.body}>
      <Labeled label={m.editor_record_summary()}>
        <TextArea
          onChange={(event) => onChange(withText(record, locale, { summary: event.target.value }))}
          spellCheck={false}
          value={text.summary ?? ''}
        />
      </Labeled>
      <Labeled hint={m.editor_achievements_hint()} label={m.editor_achievements()}>
        <TextArea
          onChange={(event) =>
            onChange(withText(record, locale, { achievements: event.target.value.split('\n') }))
          }
          spellCheck={false}
          value={text.achievements.join('\n')}
        />
      </Labeled>
    </div>
  );
}

function AwardBody({
  locale,
  onChange,
  record,
}: {
  locale: Locale;
  onChange: (next: AwardRecord) => void;
  record: AwardRecord;
}) {
  return (
    <Labeled label={m.editor_record_summary()}>
      <TextArea
        onChange={(event) => onChange(withText(record, locale, { summary: event.target.value }))}
        spellCheck={false}
        value={record.text[locale].summary ?? ''}
      />
    </Labeled>
  );
}

function PositionKind({
  onChange,
  value,
}: {
  onChange: (value: PositionRecord['kind']) => void;
  value: PositionRecord['kind'];
}) {
  const Icon = value === 'education' ? GraduationCapIcon : BriefcaseIcon;
  return (
    <Menu.Root>
      <Menu.Trigger className={metaItem({ as: 'control' })}>
        <Icon aria-hidden />
        {value === 'education' ? m.editor_education() : m.editor_experience()}
        <ChevronDownIcon aria-hidden />
      </Menu.Trigger>
      <Menu.Popup>
        <Menu.Item onClick={() => onChange('experience')}>
          <BriefcaseIcon aria-hidden />
          {m.editor_experience()}
        </Menu.Item>
        <Menu.Item onClick={() => onChange('education')}>
          <GraduationCapIcon aria-hidden />
          {m.editor_education()}
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  );
}

export function RecordEditorPage({
  context,
  identity,
  kind,
  record: initial,
}: {
  context: RecordContext;
  identity: string;
  kind: RecordKind;
  record: AdminRecord;
}) {
  const navigate = useNavigate();
  const router = useRouter();
  const subtitleField = useRef<HTMLTextAreaElement>(null);
  const [record, setRecord] = useState(initial);
  const [original, setOriginal] = useState(initial.slug);
  const [locale, setLocale] = useState<Locale>('ko');
  const [status, setStatus] = useState<SaveStatus>('saved');
  const latest = useRef(initial);
  const saved = useRef(initial.slug);
  const blank = useRef(recordUntitled(initial));
  const left = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { hue } = adminKinds[kind];
  const problemOf = (next: AdminRecord, from: string): SlugProblem =>
    next.slug.replaceAll('-', '') === ''
      ? 'empty'
      : next.slug !== from && context.slugs.includes(next.slug)
        ? 'taken'
        : undefined;
  const slugProblem = problemOf(record, original);

  const save = (next: AdminRecord) => {
    saveAdminRecord({ data: saveRequest(next, saved.current) })
      .then(() => {
        blank.current = false;
        setStatus('saved');
        if (next.slug !== saved.current) {
          saved.current = next.slug;
          setOriginal(next.slug);
          void navigate({
            params: { kind, slug: next.slug },
            replace: true,
            search: next.table === 'awards' ? { type: 'award' } : {},
            state: (state) => ({ ...state, editor: identity }),
            to: '/admin/$kind/$slug',
          });
        }
      })
      .catch(() => setStatus('failed'));
  };

  const show = (next: AdminRecord) => {
    latest.current = next;
    setRecord(next);
    clearTimeout(timer.current);
    if (problemOf(next, saved.current) || recordUntitled(next)) {
      setStatus('blocked');
    } else {
      setStatus('saving');
      timer.current = setTimeout(() => save(next), 800);
    }
  };
  const history = useEditHistory<AdminRecord>(show);
  const change = (next: AdminRecord) => {
    history.record(latest.current, next);
    show(next);
  };

  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
      clearTimeout(timer.current);
      setTimeout(() => {
        if (left.current && blank.current) {
          void deleteAdminRecord({
            data: { slug: saved.current, table: latest.current.table },
          }).then(async () => router.invalidate());
        }
      });
    };
  }, [router]);

  const title = recordTitle(record, locale);
  const subtitle = subtitleOf(record, locale);
  const titleLabel = record.table === 'positions' ? m.editor_role() : m.editor_title();
  const subtitleLabel =
    record.table === 'awards'
      ? m.editor_issuer()
      : record.table === 'positions'
        ? m.editor_org()
        : m.editor_summary();
  const attached =
    record.table === 'awards' ? null : (
      <>
        {record.table === 'positions' ? (
          <ImageField
            label={m.editor_logo()}
            onChange={(logo) => {
              const current = latest.current;
              if (current.table === 'positions') {
                change({ ...current, logo });
              }
            }}
            onError={() => setStatus('uploadFailed')}
            value={record.logo}
          />
        ) : null}
        <LinksField
          kinds={context.linkKinds}
          links={record.links}
          onChange={(links) => {
            const current = latest.current;
            if (current.table !== 'awards') {
              change({ ...current, links });
            }
          }}
          taxonomy={context.taxonomy}
        />
      </>
    );
  return (
    <div className={styles.scope} {...{ [historyScope]: '' }}>
      <DetailLayout
        head={
          <header className={styles.header}>
            <div className={styles.locale}>
              <Segmented<Locale>
                aria-label={m.editor_language()}
                items={[
                  { label: m.editor_korean(), value: 'ko' },
                  { label: m.editor_english(), value: 'en' },
                ]}
                onValueChange={setLocale}
                value={locale}
              />
            </div>
            <LineField
              className={fieldStyles.title}
              invalid={status === 'blocked' && recordUntitled(record) && locale === 'ko'}
              label={titleLabel}
              next={() => subtitleField.current?.focus()}
              onChange={(value) => change(retitled(latest.current, locale, value))}
              placeholder={titleLabel}
              value={title}
            />
            <LineField
              className={fieldStyles.summary}
              label={subtitleLabel}
              next={() => undefined}
              onChange={(value) => change(resubtitled(latest.current, locale, value))}
              placeholder={subtitleLabel}
              ref={subtitleField}
              value={subtitle}
            />
            <div className={metaRow}>
              <Toggle
                icon={EyeIcon}
                off={m.editor_draft()}
                offIcon={EyeOffIcon}
                on={m.editor_public()}
                onChange={(visible) => change({ ...latest.current, wip: !visible })}
                value={!record.wip}
              />
              {record.table === 'positions' ? (
                <PositionKind
                  onChange={(next) => {
                    const current = latest.current;
                    if (current.table === 'positions') {
                      change({ ...current, kind: next });
                    }
                  }}
                  value={record.kind}
                />
              ) : null}
              {record.table === 'awards' ? (
                <MonthField
                  hue={hue}
                  onChange={(date) => {
                    const current = latest.current;
                    if (current.table === 'awards') {
                      change({ ...current, date });
                    }
                  }}
                  value={record.date}
                />
              ) : (
                <PeriodField
                  end={record.end}
                  hue={hue}
                  onChange={(patch) => {
                    const current = latest.current;
                    if (current.table !== 'awards') {
                      change(
                        'start' in patch
                          ? { ...current, start: patch.start }
                          : { ...current, end: patch.ongoing ? null : patch.end },
                      );
                    }
                  }}
                  ongoing={record.end === null}
                  start={record.start}
                />
              )}
              <Slug
                moved={false}
                onChange={(slug) => change({ ...latest.current, slug })}
                original={original}
                prefix={`/${kind}/`}
                problem={slugProblem}
                value={record.slug}
              />
              <Remove
                onRemove={async () => {
                  clearTimeout(timer.current);
                  blank.current = false;
                  await deleteAdminRecord({ data: { slug: saved.current, table: record.table } });
                  await navigate({ params: { kind }, to: '/admin/$kind' });
                }}
                title={recordTitle(record, 'ko')}
              />
            </div>
          </header>
        }
        key={locale}
      >
        <div className={styles.body}>
          {record.table === 'research' ? (
            <ResearchBody locale={locale} onChange={change} record={record} />
          ) : null}
          {record.table === 'positions' ? (
            <PositionBody locale={locale} onChange={change} record={record} />
          ) : null}
          {record.table === 'awards' ? (
            <AwardBody locale={locale} onChange={change} record={record} />
          ) : null}
          {attached}
        </div>
        <EditBar
          history={history.link}
          status={<Status status={slugProblem ? 'blocked' : status} />}
        />
      </DetailLayout>
    </div>
  );
}
