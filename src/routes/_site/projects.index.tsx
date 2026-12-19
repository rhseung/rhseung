import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod/mini';
import { ProjectListPage } from '@/pages/project';
import { filterParam } from '@/shared/lib/route';

export const Route = createFileRoute('/_site/projects/')({
  component: ProjectsRoute,
  validateSearch: z.object({ category: filterParam, q: filterParam }),
});

function ProjectsRoute() {
  const { category = '', q = '' } = Route.useSearch();
  const navigate = Route.useNavigate();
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
