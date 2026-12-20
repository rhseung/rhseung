export const login = 'rhseung';

export const contributionYearsQuery = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection { contributionYears }
  }
}`;

export const yearAlias = (year: number) => `y${String(year)}`;

export function yearTalliesQuery(years: number[]) {
  const collections = years.map(
    (year) =>
      `${yearAlias(year)}: contributionsCollection(from: "${String(year)}-01-01T00:00:00Z", to: "${String(year)}-12-31T23:59:59Z") { ...tally }`,
  );
  return `query ($login: String!) {
  user(login: $login) {
    ${collections.join('\n    ')}
  }
}

fragment tally on ContributionsCollection {
  totalCommitContributions
  totalIssueContributions
  totalPullRequestContributions
  totalPullRequestReviewContributions
}`;
}

export const repositoriesQuery = `query ($login: String!, $cursor: String) {
  user(login: $login) {
    repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      pageInfo { hasNextPage endCursor }
      nodes {
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
  }
}`;
