import { isGithubRepository } from '@/app/components/Pages/Projects/models';

const REVALIDATE_SECONDS = 60 * 60;

export async function GET() {
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME;

  if (!username) {
    console.error('NEXT_PUBLIC_GITHUB_USERNAME is not configured.');
    return Response.json(
      { error: 'GitHub username is not configured.' },
      { status: 500 },
    );
  }

  let githubResponse: Response;

  try {
    githubResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&direction=desc&per_page=100`,
      {
        headers: {
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
        next: { revalidate: REVALIDATE_SECONDS },
      },
    );
  } catch (error) {
    console.error('GitHub repositories request failed:', error);
    return Response.json(
      { error: 'Unable to reach the GitHub API.' },
      { status: 502 },
    );
  }

  if (!githubResponse.ok) {
    console.error('GitHub API returned an unsuccessful response.', {
      status: githubResponse.status,
      rateLimitRemaining: githubResponse.headers.get('x-ratelimit-remaining'),
      rateLimitReset: githubResponse.headers.get('x-ratelimit-reset'),
    });

    return Response.json(
      { error: 'GitHub API request failed.' },
      { status: 502 },
    );
  }

  let repositories: unknown;

  try {
    repositories = await githubResponse.json();
  } catch (error) {
    console.error('Unable to parse the GitHub repositories response:', error);
    return Response.json(
      { error: 'GitHub API returned an invalid response.' },
      { status: 502 },
    );
  }

  if (!Array.isArray(repositories) || !repositories.every(isGithubRepository)) {
    console.error('GitHub API returned repositories in an unexpected format.');
    return Response.json(
      { error: 'GitHub API returned an invalid response.' },
      { status: 502 },
    );
  }

  const projects = repositories
    .filter(
      (repository) =>
        repository.description !== null &&
        repository.topics.includes('project-image'),
    )
    .slice(0, 4);

  return Response.json(projects);
}
