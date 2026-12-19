import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/admin/media')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { uploadMedia } = await import('@/pages/admin/server/media');
        return uploadMedia(request);
      },
    },
  },
});
