import { createFileRoute } from '@tanstack/react-router';
import { ResearchPage } from '@/pages/research';

export const Route = createFileRoute('/_site/research/')({ component: ResearchPage });
