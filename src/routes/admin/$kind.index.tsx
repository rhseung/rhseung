import { createFileRoute } from '@tanstack/react-router';
import { AdminListPage, isAdminKind } from '@/pages/admin';
import { getAdminRows } from '@/pages/admin/server/functions';
import { notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/admin/$kind/')({
  component: AdminListRoute,
  loader: async ({ params }) => {
    if (!isAdminKind(params.kind)) {
      throw notFoundError();
    }
    return { kind: params.kind, rows: await getAdminRows({ data: { kind: params.kind } }) };
  },
});

function AdminListRoute() {
  const { kind, rows } = Route.useLoaderData();
  return <AdminListPage key={kind} kind={kind} rows={rows} />;
}
