import { createFileRoute, useLocation } from '@tanstack/react-router';
import { useEffect } from 'react';
import { z } from 'zod/mini';
import { ProjectListPage } from '@/pages/project';
import { movedSlug, redirects } from '@/shared/db';
import { filterParam } from '@/shared/lib/route';

export const Route = createFileRoute('/_site/projects/')({
  component: ProjectsRoute,
  validateSearch: z.object({ category: filterParam, q: filterParam }),
});

function ProjectsRoute() {
  const { category = '', q = '' } = Route.useSearch();
  const navigate = Route.useNavigate();
  const hash = useLocation({ select: (location) => location.hash });
  useEffect(() => {
    const renamed = hash ? movedSlug(redirects, 'projects', hash) : undefined;
    if (renamed) {
      void navigate({ hash: renamed, replace: true, resetScroll: false });
    }
  }, [hash, navigate]);
  const update = (next: { category?: string | undefined; q?: string | undefined }) => {
    void navigate({
      replace: true,
      resetScroll: false,
      search: (previous) => ({ ...previous, ...next }),
    });
  };
  return (
    <ProjectListPage
      category={category}
      onCategoryChange={(value) => update({ category: value || undefined })}
      onClear={() => update({ category: undefined, q: undefined })}
      onQueryChange={(value) => update({ q: value || undefined })}
      query={q}
    />
  );
}
