import { createFileRoute } from '@tanstack/react-router';
import { PostListPage } from '@/pages/post';

export const Route = createFileRoute('/_site/posts/')({ component: PostListPage });
