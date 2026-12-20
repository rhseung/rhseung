import { z } from 'zod';
import { yearAlias } from './queries';
import type { LanguageSize, YearTally } from './types';

const response = <T extends z.ZodType>(user: T) => z.object({ data: z.object({ user }) });

const tally = z.object({
  totalCommitContributions: z.number(),
  totalIssueContributions: z.number(),
  totalPullRequestContributions: z.number(),
  totalPullRequestReviewContributions: z.number(),
});

export const contributionYears = response(
  z.object({ contributionsCollection: z.object({ contributionYears: z.array(z.number()) }) }),
);

export const yearTallies = response(z.record(z.string(), tally));

export const repositoriesPage = response(
  z.object({
    repositories: z.object({
      nodes: z.array(
        z.object({
          languages: z.object({
            edges: z.array(
              z.object({
                node: z.object({ color: z.string().nullable(), name: z.string() }),
                size: z.number(),
              }),
            ),
          }),
        }),
      ),
      pageInfo: z.object({ endCursor: z.string().nullable(), hasNextPage: z.boolean() }),
    }),
  }),
);

export function toYearTallies({ data }: z.infer<typeof yearTallies>, years: number[]): YearTally[] {
  return years.map((year) => {
    const counts = data.user[yearAlias(year)];
    if (!counts) {
      throw new Error(`github: no contributions for ${String(year)}`);
    }
    return {
      commits: counts.totalCommitContributions,
      issues: counts.totalIssueContributions,
      pullRequests: counts.totalPullRequestContributions,
      reviews: counts.totalPullRequestReviewContributions,
      year,
    };
  });
}

export function toRepositoriesPage({ data }: z.infer<typeof repositoriesPage>): {
  next: string | null;
  repositories: LanguageSize[][];
} {
  const { nodes, pageInfo } = data.user.repositories;
  return {
    next: pageInfo.hasNextPage ? pageInfo.endCursor : null,
    repositories: nodes.map(({ languages }) =>
      languages.edges.map(({ node, size }) => ({
        bytes: size,
        color: node.color,
        name: node.name,
      })),
    ),
  };
}
