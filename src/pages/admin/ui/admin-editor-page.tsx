import { useNavigate } from '@tanstack/react-router';
import type { JSONContent } from '@tiptap/core';
import type { RefObject } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import CircleAlertIcon from '~icons/keyline-icons/circle-alert';
import PlusIcon from '~icons/keyline-icons/plus';
import { m } from '@/shared/i18n';
import type { Heading } from '@/shared/lib/markdown';
import { DetailLayout } from '@/shared/ui/detail-layout';
import { PendingText, Spinner } from '@/shared/ui/pending';
import { Segmented } from '@/shared/ui/segmented';
import type { TocPick } from '@/shared/ui/toc';
import { SideToc, TocSheet, useActiveHeading } from '@/shared/ui/toc';
import type { AdminEntry, DocumentEntry, EditorContext, ProjectEntry } from '../model/entry';
import { untitled } from '../model/entry';
import { deleteAdminEntry, saveAdminEntry } from '../server/functions';
import type { EditorHeading, EditorNav } from './document-editor';
import { DocumentEditor } from './document-editor';
import type { SlugProblem } from './meta-fields';
import { MetaFields } from './meta-fields';

type Locale = 'en' | 'ko';
type SaveStatus = 'blocked' | 'failed' | 'saved' | 'saving' | 'uploadFailed';

const styles = {
  header: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'post.head',
    marginBlockEnd: 'detail.block',
    smDown: { gap: 'stack' },
  }),
  locale: css({ alignSelf: 'flex-start' }),
  sheet: css({ xl: { display: 'none' } }),
  side: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'xl',
    insetBlockStart: 'page.top',
    position: 'sticky',
  }),
  sideAdd: css({
    '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: 'xs',
    paddingBlock: 'toc.item',
    textStyle: 'block.toc',
  }),
  sideItem: css({
    _hover: { color: 'text.neutral.strong' },
    '&[data-depth="3"]': { paddingInlineStart: 'toc.indent' },
    '& svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    cursor: 'pointer',
    display: 'flex',
    gap: 'xs',
    overflow: 'hidden',
    paddingBlock: 'toc.item',
    textAlign: 'start',
    textOverflow: 'ellipsis',
    textStyle: 'block.toc',
    whiteSpace: 'nowrap',
  }),
  sideLabel: css({
    color: 'text.neutral.strong',
    fontWeight: 'semibold',
    marginBlockEnd: 'xs',
    textStyle: 'block.toc',
  }),
  sideSection: css({ display: 'flex', flexDirection: 'column' }),
  status: css({
    '&[data-tone=danger]': { color: 'text.danger' },
    '& svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    color: 'text.neutral',
    display: 'inline-flex',
    flex: 'none',
    gap: 'xs',
    paddingInline: 'sm',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  statusLabels: css({
    '& > :not([data-shown])': { visibility: 'hidden' },
    '& > *': { gridArea: '1 / 1' },
    display: 'grid',
  }),
  summary: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'transparent',
    color: 'text.neutral',
    outline: 'none',
    overflow: 'hidden',
    resize: 'none',
    textStyle: 'body.b1',
    width: 'full',
  }),
  title: css({
    _placeholder: { color: 'text.placeholder' },
    '&[data-invalid]::placeholder': { color: 'text.danger' },
    bg: 'transparent',
    color: 'text.neutral.strong',
    outline: 'none',
    overflow: 'hidden',
    resize: 'none',
    smDown: { textStyle: 'headline.compact' },
    textStyle: 'headline.h1',
    width: 'full',
  }),
};

function merge(entry: AdminEntry, patch: Partial<DocumentEntry> | Partial<ProjectEntry>) {
  const next: AdminEntry = { ...entry };
  Object.assign(next, patch);
  return next;
}

function texts(entry: AdminEntry, locale: Locale) {
  return entry.kind === 'projects'
    ? { summary: entry.summary[locale], title: entry.title[locale] }
    : { summary: entry.summary, title: entry.title };
}

function withTexts(entry: AdminEntry, locale: Locale, patch: { summary?: string; title?: string }) {
  if (entry.kind !== 'projects') {
    return merge(entry, patch);
  }
  return merge(entry, {
    ...(patch.summary === undefined
      ? null
      : { summary: { ...entry.summary, [locale]: patch.summary } }),
    ...(patch.title === undefined ? null : { title: { ...entry.title, [locale]: patch.title } }),
  });
}

function bodyOf(entry: AdminEntry, locale: Locale) {
  return entry.kind === 'projects' ? entry.body[locale] : entry.body;
}

function withBody(entry: AdminEntry, locale: Locale, body: JSONContent) {
  return entry.kind === 'projects'
    ? merge(entry, { body: { ...entry.body, [locale]: body } })
    : merge(entry, { body });
}

function saveRequest(entry: AdminEntry, original: string) {
  if (entry.kind === 'projects') {
    const { kind, ...input } = entry;
    return { input, kind, original };
  }
  const { kind, publishedAt: _publishedAt, ...input } = entry;
  return { input, kind, original };
}

function LineField({
  className,
  invalid = false,
  label,
  next,
  onChange,
  placeholder,
  ref,
  value,
}: {
  className: string;
  invalid?: boolean;
  label: string;
  next: () => void;
  onChange: (value: string) => void;
  placeholder: string;
  ref?: RefObject<HTMLTextAreaElement | null>;
  value: string;
}) {
  const own = useRef<HTMLTextAreaElement>(null);
  const field = ref ?? own;
  useLayoutEffect(() => {
    const element = field.current;
    if (element) {
      element.style.height = 'auto';
      element.style.height = `${String(element.scrollHeight)}px`;
    }
  }, [field, value]);
  return (
    <textarea
      aria-invalid={invalid}
      aria-label={label}
      className={className}
      data-invalid={invalid ? '' : undefined}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          next();
        }
      }}
      placeholder={placeholder}
      ref={field}
      rows={1}
      spellCheck={false}
      value={value}
    />
  );
}

const statusLabels = {
  blocked: m.editor_save_blocked,
  failed: m.editor_save_failed,
  saved: m.editor_saved,
  saving: m.editor_saving,
  uploadFailed: m.editor_upload_failed,
};

function Status({ status }: { status: SaveStatus }) {
  const danger = status === 'blocked' || status === 'failed' || status === 'uploadFailed';
  const Icon = danger ? CircleAlertIcon : CheckIcon;
  return (
    <span className={styles.status} data-tone={danger ? 'danger' : undefined} role="status">
      {status === 'saving' ? <Spinner /> : <Icon aria-hidden />}
      {danger ? (
        statusLabels[status]()
      ) : (
        <span className={styles.statusLabels}>
          <span data-shown={status === 'saved' ? '' : undefined}>{statusLabels.saved()}</span>
          <span data-shown={status === 'saving' ? '' : undefined}>
            <PendingText>{statusLabels.saving()}</PendingText>
          </span>
        </span>
      )}
    </span>
  );
}

function Side({
  active,
  entries,
  entry,
  linkKinds,
  onPick,
}: {
  active: string;
  entries: Heading[];
  entry: AdminEntry;
  linkKinds: EditorContext['linkKinds'];
  onPick: TocPick;
}) {
  const toc =
    entries.length > 0 ? <SideToc active={active} entries={entries} onPick={onPick} /> : null;
  if (entry.kind !== 'projects') {
    return toc;
  }
  return (
    <div className={styles.side}>
      {toc}
      <section className={styles.sideSection}>
        <span className={styles.sideLabel}>{m.editor_links()}</span>
        {entry.links.map((link) => (
          <span className={styles.sideItem} key={link.url}>
            {linkKinds.find((kind) => kind.slug === link.kind)?.label ?? link.kind}{' '}
            {link.url.replace(/^https?:\/\//, '')}
          </span>
        ))}
        <button className={styles.sideAdd} type="button">
          <PlusIcon aria-hidden />
          {m.editor_link_add()}
        </button>
      </section>
    </div>
  );
}

const noElement = () => null;

export function AdminEditorPage({
  context,
  entry: initial,
}: {
  context: EditorContext;
  entry: AdminEntry;
}) {
  const navigate = useNavigate();
  const summaryField = useRef<HTMLTextAreaElement>(null);
  const [entry, setEntry] = useState(initial);
  const [original, setOriginal] = useState(initial.slug);
  const [locale, setLocale] = useState<Locale>('ko');
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [outline, setOutline] = useState<{ headings: EditorHeading[]; nav?: EditorNav }>({
    headings: [],
  });
  const entries: Heading[] = outline.headings.map((heading) => ({
    depth: heading.depth,
    id: String(heading.pos),
    text: heading.text || m.editor_title_empty(),
  }));
  const { nav } = outline;
  const locate = useMemo(() => (nav ? (id: string) => nav.locate(Number(id)) : noElement), [nav]);
  const active = useActiveHeading(
    entries.map((heading) => heading.id),
    locate,
  );
  const pick: TocPick = (heading) => nav?.jump(Number(heading.id));
  const latest = useRef(initial);
  const saved = useRef(initial.slug);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const problemOf = (next: AdminEntry, from: string): SlugProblem =>
    next.slug.replaceAll('-', '') === ''
      ? 'empty'
      : next.slug !== from && context.slugs.includes(next.slug)
        ? 'taken'
        : undefined;
  const slugProblem = problemOf(entry, original);

  const save = (next: AdminEntry) => {
    saveAdminEntry({ data: saveRequest(next, saved.current) })
      .then(({ publishedAt }) => {
        setStatus('saved');
        if (next.kind !== 'projects' && publishedAt !== next.publishedAt) {
          latest.current = merge(latest.current, { publishedAt });
          setEntry(latest.current);
        }
        if (next.slug !== saved.current) {
          saved.current = next.slug;
          setOriginal(next.slug);
          void navigate({
            params: { kind: next.kind, slug: next.slug },
            replace: true,
            to: '/admin/$kind/$slug',
          });
        }
      })
      .catch(() => setStatus('failed'));
  };

  const change = (next: AdminEntry) => {
    latest.current = next;
    setEntry(next);
    clearTimeout(timer.current);
    if (problemOf(next, saved.current) || untitled(next)) {
      setStatus('blocked');
    } else {
      setStatus('saving');
      timer.current = setTimeout(() => save(next), 800);
    }
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  const { summary, title } = texts(entry, locale);
  const shown: SaveStatus = slugProblem ? 'blocked' : status;
  return (
    <DetailLayout
      head={
        <header className={styles.header}>
          {entry.kind === 'projects' ? (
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
          ) : null}
          <LineField
            className={styles.title}
            invalid={
              status === 'blocked' &&
              untitled(entry) &&
              (entry.kind !== 'projects' || locale === 'ko')
            }
            label={m.editor_title()}
            next={() => summaryField.current?.focus()}
            onChange={(value) => change(withTexts(entry, locale, { title: value }))}
            placeholder={m.editor_title()}
            value={title}
          />
          <LineField
            className={styles.summary}
            label={m.editor_summary()}
            next={() => document.querySelector<HTMLElement>('.ProseMirror')?.focus()}
            onChange={(value) => change(withTexts(entry, locale, { summary: value }))}
            placeholder={m.editor_summary_placeholder()}
            ref={summaryField}
            value={summary}
          />
          <MetaFields
            context={context}
            entry={entry}
            onChange={(patch) => change(merge(entry, patch))}
            onRemove={async () => {
              clearTimeout(timer.current);
              await deleteAdminEntry({ data: { kind: entry.kind, slug: saved.current } });
              await navigate({ params: { kind: entry.kind }, to: '/admin/$kind' });
            }}
            original={original}
            slugProblem={slugProblem}
            title={title}
          />
        </header>
      }
      key={locale}
      side={
        <Side
          active={active}
          entries={entries}
          entry={entry}
          linkKinds={context.linkKinds}
          onPick={pick}
        />
      }
    >
      {entries.length > 0 ? (
        <div className={styles.sheet}>
          <TocSheet active={active} entries={entries} onPick={pick} />
        </div>
      ) : null}
      <DocumentEditor
        content={bodyOf(entry, locale)}
        notes={new Map(context.notes.map((note) => [note.slug, note.title]))}
        onChange={(body) => change(withBody(latest.current, locale, body))}
        onHeadings={(headings, next) => setOutline({ headings, nav: next })}
        onUploadError={() => setStatus('uploadFailed')}
        status={<Status status={shown} />}
      />
    </DetailLayout>
  );
}
