import { useNavigate, useRouter } from '@tanstack/react-router';
import type { JSONContent } from '@tiptap/core';
import type { Root } from 'hast';
import { useEffect, useMemo, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { documentToTree } from '@/shared/lib/document';
import type { Heading } from '@/shared/lib/markdown';
import { minuteLabel } from '@/shared/lib/period';
import { Temporal } from '@/shared/lib/temporal';
import { Button } from '@/shared/ui/button';
import { DetailLayout } from '@/shared/ui/detail-layout';
import { Markdown } from '@/shared/ui/markdown';
import { Spinner } from '@/shared/ui/pending';
import { Segmented } from '@/shared/ui/segmented';
import type { TocPick } from '@/shared/ui/toc';
import { SideToc, TocSheet, useActiveHeading } from '@/shared/ui/toc';
import type { AdminEntry, DocumentEntry, EditorContext, ProjectEntry } from '../model/entry';
import { untitled } from '../model/entry';
import { deleteAdminEntry, getAdminRevision, saveAdminEntry } from '../server/functions';
import type { EditorHeading, EditorNav } from './document-editor';
import { DocumentEditor } from './document-editor';
import { historyScope, useEditHistory } from './edit-history';
import type { RevisionRow } from './history-drawer';
import { HistoryDrawer } from './history-drawer';
import { ImageField } from './image-field';
import { fieldStyles, LineField } from './line-field';
import { LinksField } from './links-field';
import type { SlugProblem } from './meta-fields';
import { MetaFields } from './meta-fields';
import type { SaveStatus } from './save-status';
import { Status } from './save-status';

type Locale = 'en' | 'ko';

const styles = {
  fields: css({
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: 'hairline',
    borderColor: 'border.neutral',
    display: 'flex',
    flexDirection: 'column',
    gap: 'field.stack',
    marginBlockEnd: 'detail.block',
    paddingBlockEnd: 'xl',
  }),
  header: css({
    display: 'flex',
    flexDirection: 'column',
    gap: 'post.head',
    marginBlockEnd: 'detail.block',
    smDown: { gap: 'stack' },
  }),
  locale: css({ alignSelf: 'flex-start' }),
  preview: css({
    alignItems: 'center',
    bg: 'bg.card',
    borderRadius: 'lg',
    color: 'text.neutral.strong',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'md',
    insetBlockStart: 'sm',
    justifyContent: 'space-between',
    marginBlockEnd: 'detail.block',
    paddingBlock: 'stack',
    paddingInline: 'md',
    position: 'sticky',
    textStyle: 'body.b2',
    zIndex: 'raised',
  }),
  previewActions: css({ display: 'flex', flexWrap: 'wrap', gap: 'sm' }),
  previewNote: css({ color: 'text.neutral' }),
  scope: css({ display: 'contents' }),
  sheet: css({ xl: { display: 'none' } }),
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

type EntryFields = Partial<DocumentEntry> | Partial<ProjectEntry>;

function fieldsOf(entry: AdminEntry): EntryFields {
  if (entry.kind === 'projects') {
    const { body: _body, ...fields } = entry;
    return fields;
  }
  const { body: _body, publishedAt: _publishedAt, ...fields } = entry;
  return fields;
}

function saveRequest(entry: AdminEntry, original: string) {
  if (entry.kind === 'projects') {
    const { kind, ...input } = entry;
    return { input, kind, original };
  }
  const { kind, publishedAt: _publishedAt, ...input } = entry;
  return { input, kind, original };
}

interface ProjectFieldsProps {
  linkKinds: EditorContext['linkKinds'];
  onChange: (patch: Partial<ProjectEntry>) => void;
  onUploadError: () => void;
  project: ProjectEntry;
  taxonomy: EditorContext['taxonomy']['linkKinds'];
}

function ProjectFields({
  linkKinds,
  onChange,
  onUploadError,
  project,
  taxonomy,
}: ProjectFieldsProps) {
  return (
    <>
      <ImageField
        label={m.editor_cover()}
        onChange={(cover) => onChange({ cover })}
        onError={onUploadError}
        orientation="horizontal"
        value={project.cover}
      />
      <LinksField
        kinds={linkKinds}
        links={project.links}
        onChange={(links) => onChange({ links })}
        orientation="horizontal"
        taxonomy={taxonomy}
      />
    </>
  );
}

const noElement = () => null;

type Revision = Awaited<ReturnType<typeof getAdminRevision>>;

interface Preview {
  revision: { body: Revision; tree: Root | null } | 'failed' | 'loading';
  row: RevisionRow;
}

async function revisionTree(revision: Revision, locale: Locale) {
  const shown = revision.kind === 'projects' ? revision.body[locale] : revision.body;
  return shown ? documentToTree(shown) : null;
}

function restored(entry: AdminEntry, revision: Revision) {
  if (revision.kind === 'projects') {
    return entry.kind === 'projects' ? merge(entry, { body: revision.body }) : entry;
  }
  return entry.kind === 'projects' ? entry : merge(entry, { body: revision.body });
}

export function AdminEditorPage({
  context,
  entry: initial,
  identity,
}: {
  context: EditorContext;
  entry: AdminEntry;
  identity: string;
}) {
  const navigate = useNavigate();
  const router = useRouter();
  const summaryField = useRef<HTMLTextAreaElement>(null);
  const [entry, setEntry] = useState(initial);
  const [original, setOriginal] = useState(initial.slug);
  const [locale, setLocale] = useState<Locale>('ko');
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [version, setVersion] = useState(0);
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
  const blank = useRef(untitled(initial));
  const left = useRef(false);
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
        blank.current = false;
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
            state: (state) => ({ ...state, editor: identity }),
            to: '/admin/$kind/$slug',
          });
        }
      })
      .catch(() => setStatus('failed'));
  };

  const show = (next: AdminEntry) => {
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
  const history = useEditHistory<EntryFields>((fields) => show(merge(latest.current, fields)));
  const change = (next: AdminEntry) => {
    history.record(fieldsOf(latest.current), fieldsOf(next));
    show(next);
  };

  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
      clearTimeout(timer.current);
      setTimeout(() => {
        if (left.current && blank.current) {
          void deleteAdminEntry({ data: { kind: latest.current.kind, slug: saved.current } }).then(
            async () => router.invalidate(),
          );
        }
      });
    };
  }, [router]);

  const pickRevision = (row: RevisionRow) => {
    setPreview({ revision: 'loading', row });
    getAdminRevision({ data: { id: row.id, kind: entry.kind, slug: saved.current } })
      .then(async (body) => ({ body, tree: await revisionTree(body, locale) }))
      .then((revision) =>
        setPreview((current) => (current?.row.id === row.id ? { revision, row } : current)),
      )
      .catch(() =>
        setPreview((current) =>
          current?.row.id === row.id ? { revision: 'failed', row } : current,
        ),
      );
  };

  const { summary, title } = texts(entry, locale);
  const patchProject = (patch: Partial<ProjectEntry>) => {
    change(merge(latest.current, patch));
  };
  const fields =
    entry.kind === 'projects' ? (
      <ProjectFields
        linkKinds={context.linkKinds}
        onChange={patchProject}
        onUploadError={() => setStatus('uploadFailed')}
        project={entry}
        taxonomy={context.taxonomy.linkKinds}
      />
    ) : null;
  const shown: SaveStatus = slugProblem ? 'blocked' : status;
  return (
    <div className={styles.scope} {...{ [historyScope]: '' }}>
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
              history={
                <HistoryDrawer
                  kind={entry.kind}
                  onPick={pickRevision}
                  picked={preview?.row.id}
                  slug={original}
                />
              }
              onChange={(patch) => change(merge(entry, patch))}
              onRemove={async () => {
                clearTimeout(timer.current);
                blank.current = false;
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
          entries.length > 0 ? <SideToc active={active} entries={entries} onPick={pick} /> : null
        }
      >
        {fields ? <div className={styles.fields}>{fields}</div> : null}
        {entries.length > 0 ? (
          <div className={styles.sheet}>
            <TocSheet active={active} entries={entries} onPick={pick} />
          </div>
        ) : null}
        {preview ? (
          <>
            <div className={styles.preview} role="status">
              <span>
                {m.editor_history_viewing({
                  time: minuteLabel(Temporal.Instant.fromEpochMilliseconds(preview.row.createdAt)),
                })}
              </span>
              <span className={styles.previewActions}>
                <Button onClick={() => setPreview(null)} size="tiny" variant="soft">
                  {m.editor_history_leave()}
                </Button>
                <Button
                  disabled={typeof preview.revision === 'string'}
                  onClick={() => {
                    if (typeof preview.revision !== 'string') {
                      change(restored(latest.current, preview.revision.body));
                      setPreview(null);
                      setVersion((current) => current + 1);
                    }
                  }}
                  size="tiny"
                  variant="solid"
                >
                  {m.editor_history_restore()}
                </Button>
              </span>
            </div>
            {preview.revision === 'loading' ? (
              <Spinner />
            ) : preview.revision === 'failed' ? (
              <p className={styles.previewNote}>{m.editor_history_failed()}</p>
            ) : preview.revision.tree ? (
              <Markdown tree={preview.revision.tree} />
            ) : (
              <p className={styles.previewNote}>{m.editor_history_blank()}</p>
            )}
          </>
        ) : (
          <DocumentEditor
            content={bodyOf(entry, locale)}
            history={history.link}
            key={version}
            notes={new Map(context.notes.map((note) => [note.slug, note.title]))}
            onChange={(body) => change(withBody(latest.current, locale, body))}
            onHeadings={(headings, next) => setOutline({ headings, nav: next })}
            onUploadError={() => setStatus('uploadFailed')}
            status={<Status status={shown} />}
          />
        )}
      </DetailLayout>
    </div>
  );
}
