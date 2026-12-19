import { createFileRoute } from '@tanstack/react-router';
import { AdminHomePage } from '@/pages/admin';
import { getAdminOverview } from '@/pages/admin/server/functions';

export const Route = createFileRoute('/admin/')({
  component: AdminHomeRoute,
  loader: () => getAdminOverview(),
});

function AdminHomeRoute() {
  return <AdminHomePage overview={Route.useLoaderData()} />;
}
