import { createFileRoute, redirect } from '@tanstack/react-router';
import { PostDetailPage } from '@/pages/post';
import { movedSlug, posts, redirects } from '@/shared/db';
import { notFoundError } from '@/shared/lib/route';

export const Route = createFileRoute('/_site/posts/$slug')({
  component: PostRoute,
  loader: ({ params }) => {
    const post = posts.find((item) => item.slug === params.slug);
    if (!post) {
      const moved = movedSlug(redirects, 'posts', params.slug);
      if (moved) {
        redirect({ params: { slug: moved }, statusCode: 301, throw: true, to: '/posts/$slug' });
      }
      throw notFoundError();
    }
    return { crumb: post.title, post };
  },
  staticData: { wide: true },
});

function PostRoute() {
  return <PostDetailPage post={Route.useLoaderData().post} />;
}
