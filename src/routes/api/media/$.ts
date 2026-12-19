import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/media/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { readLocalMedia } = await import('@/pages/admin/server/media');
        return readLocalMedia(params._splat ?? '');
      },
    },
  },
});
