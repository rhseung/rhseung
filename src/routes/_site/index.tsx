import { createFileRoute } from '@tanstack/react-router';
import { HomePage } from '@/pages/home';
import { sections } from '@/registries.gen';

const kindSections = { award: sections.career, post: sections.post, project: sections.project };

export const Route = createFileRoute('/_site/')({ component: HomeRoute });

function HomeRoute() {
  return <HomePage sections={kindSections} />;
}
