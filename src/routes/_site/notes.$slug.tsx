import { createFileRoute, redirect } from '@tanstack/react-router';
import { NoteDetailPage } from '@/pages/note';
import { movedSlug, notes, redirects } from '@/shared/db';
import { notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/_site/notes/$slug')({
  component: NoteRoute,
  loader: ({ params }) => {
    const note = notes.find((item) => item.slug === params.slug);
    if (!note) {
      const moved = movedSlug(redirects, 'notes', params.slug);
      if (moved) {
        redirect({ params: { slug: moved }, statusCode: 301, throw: true, to: '/notes/$slug' });
      }
      throw notFoundError();
    }
    return { crumb: note.title, note };
  },
  staticData: { wide: true },
});

function NoteRoute() {
  return <NoteDetailPage note={Route.useLoaderData().note} />;
}
