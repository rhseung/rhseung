import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod/mini';
import {
  AdminEditorPage,
  isEditableKind,
  isRecordKind,
  RecordEditorPage,
  recordTableOf,
  recordTitle,
} from '@/pages/admin';
import { getAdminEntry, getAdminRecord } from '@/pages/admin/server/functions';
import { filterParam, notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/admin/$kind/$slug')({
  beforeLoad: ({ search }) => ({ recordType: search.type }),
  component: AdminEditorRoute,
  loader: async ({ context, params }) => {
    if (isRecordKind(params.kind)) {
      const table = recordTableOf(params.kind, context.recordType);
      const loaded = await getAdminRecord({ data: { slug: params.slug, table } });
      return {
        ...loaded,
        crumb: recordTitle(loaded.record, 'ko'),
        kind: params.kind,
        mode: 'record' as const,
      };
    }
    if (!isEditableKind(params.kind)) {
      throw notFoundError();
    }
    const loaded = await getAdminEntry({ data: { kind: params.kind, slug: params.slug } });
    const { entry } = loaded;
    return {
      ...loaded,
      crumb: entry.kind === 'projects' ? entry.title.ko : entry.title,
      mode: 'entry' as const,
    };
  },
  loaderDeps: ({ search }) => ({ type: search.type }),
  staticData: { wide: true },
  validateSearch: z.object({ type: filterParam }),
});

function AdminEditorRoute() {
  const loaded = Route.useLoaderData();
  if (loaded.mode === 'record') {
    const { context, kind, record } = loaded;
    return (
      <RecordEditorPage
        context={context}
        key={`${record.table}/${record.slug}`}
        kind={kind}
        record={record}
      />
    );
  }
  const { context, entry } = loaded;
  return <AdminEditorPage context={context} entry={entry} key={`${entry.kind}/${entry.slug}`} />;
}
