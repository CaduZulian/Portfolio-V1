export interface IGithubRepository {
  id: number;
  name: string;
  description: string | null;
  default_branch: string;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string | null;
  topics: string[];
}

export const isGithubRepository = (
  value: unknown,
): value is IGithubRepository => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'id' in value &&
    typeof value.id === 'number' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'description' in value &&
    (typeof value.description === 'string' || value.description === null) &&
    'default_branch' in value &&
    typeof value.default_branch === 'string' &&
    'html_url' in value &&
    typeof value.html_url === 'string' &&
    'language' in value &&
    (typeof value.language === 'string' || value.language === null) &&
    'stargazers_count' in value &&
    typeof value.stargazers_count === 'number' &&
    'forks_count' in value &&
    typeof value.forks_count === 'number' &&
    'pushed_at' in value &&
    (typeof value.pushed_at === 'string' || value.pushed_at === null) &&
    'topics' in value &&
    Array.isArray(value.topics) &&
    value.topics.every((topic) => typeof topic === 'string')
  );
};
