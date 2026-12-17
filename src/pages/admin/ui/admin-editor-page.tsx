import { useNavigate } from '@tanstack/react-router';
import type { JSONContent } from '@tiptap/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import type { Heading } from '@/shared/lib/markdown';
import { DetailLayout } from '@/shared/ui/detail-layout';
import { Segmented } from '@/shared/ui/segmented';
import type { TocPick } from '@/shared/ui/toc';
import { SideToc, TocSheet, useActiveHeading } from '@/shared/ui/toc';
import type { AdminEntry, DocumentEntry, EditorContext, ProjectEntry } from '../model/entry';
import { untitled } from '../model/entry';
import { deleteAdminEntry, saveAdminEntry } from '../server/functions';
import type { EditorHeading, EditorNav } from './document-editor';
import { DocumentEditor } from './document-editor';
import { ImageField } from './image-field';
import { fieldStyles, LineField } from './line-field';
import { LinksField } from './links-field';
import type { SlugProblem } from './meta-fields';
import { MetaFields } from './meta-fields';
import type { SaveStatus } from './save-status';
import { Status } from './save-status';

type Locale = 'en' | 'ko';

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

function Side({
  active,
  entries,
  entry,
  linkKinds,
  onChange,
  onPick,
  onUploadError,
  taxonomy,
}: {
  active: string;
  entries: Heading[];
  entry: AdminEntry;
  linkKinds: EditorContext['linkKinds'];
  onChange: (patch: Partial<ProjectEntry>) => void;
  onPick: TocPick;
  onUploadError: () => void;
  taxonomy: EditorContext['taxonomy']['linkKinds'];
}) {
  const toc =
    entries.length > 0 ? <SideToc active={active} entries={entries} onPick={onPick} /> : null;
  if (entry.kind !== 'projects') {
    return toc;
  }
  return (
    <div className={styles.side}>
      {toc}
      <ImageField
        label={m.editor_cover()}
        onChange={(cover) => onChange({ cover })}
        onError={onUploadError}
        value={entry.cover}
      />
      <LinksField
        kinds={linkKinds}
        links={entry.links}
        onChange={(links) => onChange({ links })}
        taxonomy={taxonomy}
      />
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
            className={fieldStyles.title}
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
            className={fieldStyles.summary}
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
          onChange={(patch) => change(merge(latest.current, patch))}
          onPick={pick}
          onUploadError={() => setStatus('uploadFailed')}
          taxonomy={context.taxonomy.linkKinds}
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
