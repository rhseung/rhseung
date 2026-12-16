import { createFileRoute } from '@tanstack/react-router';
import { ResumePage } from '@/pages/resume';
import { m } from '@/shared/i18n';

export const Route = createFileRoute('/_site/career/resume')({
  component: ResumePage,
  loader: () => ({ crumb: m.resume() }),
});
