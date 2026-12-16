import { createFileRoute } from '@tanstack/react-router';
import { ProjectListPage } from '@/pages/project';

export const Route = createFileRoute('/_site/projects/')({ component: ProjectListPage });
