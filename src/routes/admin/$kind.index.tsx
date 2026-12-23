import { createFileRoute } from '@tanstack/react-router';
import { AdminListPage, isAdminKind } from '@/pages/admin';
import { getAdminList } from '@/pages/admin/server/functions';
import { notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/admin/$kind/')({
  component: AdminListRoute,
  loader: async ({ params }) => {
    if (!isAdminKind(params.kind)) {
      throw notFoundError();
    }
    return { kind: params.kind, list: await getAdminList({ data: { kind: params.kind } }) };
  },
});

function AdminListRoute() {
  const { kind, list } = Route.useLoaderData();
  return <AdminListPage key={kind} kind={kind} list={list} />;
}
