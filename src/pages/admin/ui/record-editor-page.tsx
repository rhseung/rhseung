import { useNavigate } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import BriefcaseIcon from '~icons/keyline-icons/briefcase';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import EyeIcon from '~icons/keyline-icons/eye';
import EyeOffIcon from '~icons/keyline-icons/eye-off';
import GraduationCapIcon from '~icons/keyline-icons/graduation-cap';
import { m } from '@/shared/i18n';
import { DetailLayout } from '@/shared/ui/detail-layout';
import { Menu } from '@/shared/ui/menu';
import { Segmented } from '@/shared/ui/segmented';
import { adminKinds } from '../model/kinds';
import type { AdminRecord, AwardRecord, PositionRecord, ResearchRecord } from '../model/record';
import type { RecordKind } from '../model/record';
import { recordTitle, recordUntitled } from '../model/record';
import type { RecordContext } from '../server/functions';
import { deleteAdminRecord, saveAdminRecord } from '../server/functions';
import { ImageField } from './image-field';
import { fieldStyles, LineField } from './line-field';
import { LinksField } from './links-field';
import type { SlugProblem } from './meta-fields';
import { metaRow, MonthField, PeriodField, Remove, Slug, Toggle } from './meta-fields';
import type { SaveStatus } from './save-status';
import { Status } from './save-status';

type Locale = 'en' | 'ko';

const styles = {
  area: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'bg.neutral.soft',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    minHeight: '[96px]',
    outline: 'none',
    overflow: 'hidden',
    paddingBlock: 'sm',
    paddingInline: 'md',
    resize: 'none',
    textStyle: 'body.b1',
    width: 'full',
  }),
  body: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
  field: css({ display: 'flex', flexDirection: 'column', gap: 'xs' }),
  header: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'post.head',
    marginBlockEnd: 'detail.block',
    smDown: { gap: 'stack' },
  }),
  hint: css({ color: 'text.neutral', textStyle: 'meta.c1' }),
  input: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'bg.neutral.soft',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    height: 'control.touch',
    outline: 'none',
    paddingInline: 'md',
    textStyle: 'body.b1',
    width: 'full',
  }),
  kind: css({
    '& svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    borderRadius: 'sm',
    color: 'inherit',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'control.gap',
    marginInline: '-xs',
    paddingBlock: 'segment.gap',
    paddingInline: 'xs',
    stateLayer: 'base',
  }),
  label: css({ color: 'text.neutral.strong', fontWeight: 'semibold', textStyle: 'body.b2' }),
  locale: css({ alignSelf: 'flex-start' }),
  pair: css({
    display: 'grid',
    gap: 'md',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
};

function Field({ children, hint, label }: { children: ReactNode; hint?: string; label: string }) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
      {hint ? <span className={styles.hint}>{hint}</span> : null}
    </label>
  );
}

function Area({ onChange, value }: { onChange: (value: string) => void; value: string }) {
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const element = field.current;
    if (element) {
      element.style.height = 'auto';
      element.style.height = `${String(element.scrollHeight)}px`;
    }
  }, [value]);
  return (
    <textarea
      className={styles.area}
      onChange={(event) => onChange(event.target.value)}
      ref={field}
      rows={3}
      spellCheck={false}
      value={value}
    />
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
      <Field label={m.editor_org()}>
        <input
          className={styles.input}
          onChange={(event) => onChange(withText(record, locale, { org: event.target.value }))}
          placeholder={m.editor_org()}
          value={text.org}
        />
      </Field>
      <Field label={m.editor_role()}>
        <input
          className={styles.input}
          onChange={(event) => onChange(withText(record, locale, { role: event.target.value }))}
          placeholder={m.editor_role()}
          value={text.role}
        />
      </Field>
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
      <Field label={m.editor_record_summary()}>
        <Area
          onChange={(summary) => onChange(withText(record, locale, { summary }))}
          value={text.summary ?? ''}
        />
      </Field>
      <Field hint={m.editor_achievements_hint()} label={m.editor_achievements()}>
        <Area
          onChange={(value) =>
            onChange(withText(record, locale, { achievements: value.split('\n') }))
          }
          value={text.achievements.join('\n')}
        />
      </Field>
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
    <Field label={m.editor_record_summary()}>
      <Area
        onChange={(summary) => onChange(withText(record, locale, { summary }))}
        value={record.text[locale].summary ?? ''}
      />
    </Field>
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
      <Menu.Trigger className={styles.kind}>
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
  kind,
  record: initial,
}: {
  context: RecordContext;
  kind: RecordKind;
  record: AdminRecord;
}) {
  const navigate = useNavigate();
  const subtitleField = useRef<HTMLTextAreaElement>(null);
  const [record, setRecord] = useState(initial);
  const [original, setOriginal] = useState(initial.slug);
  const [locale, setLocale] = useState<Locale>('ko');
  const [status, setStatus] = useState<SaveStatus>('saved');
  const latest = useRef(initial);
  const saved = useRef(initial.slug);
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
        setStatus('saved');
        if (next.slug !== saved.current) {
          saved.current = next.slug;
          setOriginal(next.slug);
          void navigate({
            params: { kind, slug: next.slug },
            replace: true,
            search: next.table === 'awards' ? { type: 'award' } : {},
            to: '/admin/$kind/$slug',
          });
        }
      })
      .catch(() => setStatus('failed'));
  };

  const change = (next: AdminRecord) => {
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

  useEffect(() => () => clearTimeout(timer.current), []);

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
              kind={kind}
              moved={false}
              onChange={(slug) => change({ ...latest.current, slug })}
              original={original}
              problem={slugProblem}
              value={record.slug}
            />
            <Status status={slugProblem ? 'blocked' : status} />
            <Remove
              onRemove={async () => {
                clearTimeout(timer.current);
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
    </DetailLayout>
  );
}
