export interface LanguageSize {
  bytes: number;
  color: string | null;
  name: string;
}

export interface Tally {
  commits: number;
  issues: number;
  pullRequests: number;
  reviews: number;
}

export interface YearTally extends Tally {
  year: number;
}

export interface Profile {
  contributions: YearTally[];
  repositories: LanguageSize[][];
}
