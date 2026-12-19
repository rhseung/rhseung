import { createFileRoute, redirect } from '@tanstack/react-router';
import { ProjectDetailPage } from '@/pages/project';
import { movedSlug, projects, redirects } from '@/shared/db';
import { getLocale } from '@/shared/i18n';
import { notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/_site/projects/$slug')({
  component: ProjectRoute,
  loader: ({ params }) => {
    const project = projects.find((item) => item.slug === params.slug);
    if (!project) {
      const moved = movedSlug(redirects, 'projects', params.slug);
      if (moved) {
        redirect({ params: { slug: moved }, statusCode: 301, throw: true, to: '/projects/$slug' });
      }
      throw notFoundError();
    }
    return { crumb: project.title[getLocale()], project };
  },
});

function ProjectRoute() {
  return <ProjectDetailPage project={Route.useLoaderData().project} />;
}
