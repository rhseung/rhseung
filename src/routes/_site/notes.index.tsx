import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod/mini';
import { NoteListPage } from '@/pages/note';
import { filterParam } from '@/shared/lib/route';

export const Route = createFileRoute('/_site/notes/')({
  component: NotesRoute,
  validateSearch: z.object({ tag: filterParam }),
});

function NotesRoute() {
  const { tag = '' } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <NoteListPage
      onTagChange={(value) => {
        void navigate({ replace: true, resetScroll: false, search: { tag: value || undefined } });
      }}
      tag={tag}
    />
  );
}
