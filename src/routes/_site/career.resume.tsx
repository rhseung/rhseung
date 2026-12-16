import { createFileRoute } from '@tanstack/react-router';
import { ResumePage } from '@/pages/resume';

export const Route = createFileRoute('/_site/career/resume')({ component: ResumePage });
