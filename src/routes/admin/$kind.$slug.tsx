import { createFileRoute } from '@tanstack/react-router';
import { AdminEditorPage, isEditableKind } from '@/pages/admin';
import { getAdminEntry } from '@/pages/admin/server/functions';
import { notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/admin/$kind/$slug')({
  component: AdminEditorRoute,
  loader: async ({ params }) => {
    if (!isEditableKind(params.kind)) {
      throw notFoundError();
    }
    const loaded = await getAdminEntry({ data: { kind: params.kind, slug: params.slug } });
    const { entry } = loaded;
    return {
      ...loaded,
      crumb: entry.kind === 'projects' ? entry.title.ko : entry.title,
    };
  },
  staticData: { wide: true },
});

function AdminEditorRoute() {
  const { context, entry } = Route.useLoaderData();
  return <AdminEditorPage context={context} entry={entry} key={`${entry.kind}/${entry.slug}`} />;
}
