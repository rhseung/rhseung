import type { GraphQL } from './client';
import { createGraphQL } from './client';
import {
  contributionYears,
  repositoriesPage,
  toRepositoriesPage,
  toYearTallies,
  yearTallies,
} from './parse';
import { contributionYearsQuery, login, repositoriesQuery, yearTalliesQuery } from './queries';
import type { LanguageSize, Profile } from './types';

async function fetchContributions(graphql: GraphQL) {
  const { data } = await graphql(contributionYearsQuery, contributionYears);
  const years = data.user.contributionsCollection.contributionYears;
  return toYearTallies(await graphql(yearTalliesQuery(years), yearTallies), years);
}

async function fetchRepositories(graphql: GraphQL) {
  const repositories: LanguageSize[][] = [];
  let cursor: string | null = null;
  do {
    const page = toRepositoriesPage(await graphql(repositoriesQuery, repositoriesPage, { cursor }));
    repositories.push(...page.repositories);
    cursor = page.next;
  } while (cursor);
  return repositories;
}

export async function fetchProfile(token: string): Promise<Profile> {
  const graphql = createGraphQL(token, login);
  const [contributions, repositories] = await Promise.all([
    fetchContributions(graphql),
    fetchRepositories(graphql),
  ]);
  return { contributions, repositories };
}
