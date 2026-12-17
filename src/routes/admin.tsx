import { createFileRoute, Outlet } from '@tanstack/react-router';
import { AdminShell } from '@/pages/admin';

export const Route = createFileRoute('/admin')({ component: AdminLayout, ssr: false });

function AdminLayout() {
  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}
