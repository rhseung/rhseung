import { createFileRoute } from '@tanstack/react-router';
import { ProjectDetailPage } from '@/pages/project';
import { projects } from '@/shared/db';
import { notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/_site/projects/$slug')({
  component: ProjectRoute,
  loader: ({ params }) => {
    const project = projects.find((item) => item.slug === params.slug);
    if (!project) {
      throw notFoundError();
    }
    return project;
  },
});

function ProjectRoute() {
  return <ProjectDetailPage project={Route.useLoaderData()} />;
}
