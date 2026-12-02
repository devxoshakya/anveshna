const REPO = "devxoshakya/anveshna";
const API = "https://api.github.com";

export type RepoStats = {
  stars: number | null;
  forks: number | null;
  watching: number | null;
  contributors: number | null;
};

function asCount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** GitHub paginates the contributors list; the last page number is the count. */
function countFromLink(link: string | null, fallback: number): number {
  const last = link?.match(/[?&]page=(\d+)>;\s*rel="last"/);
  return last ? Number(last[1]) : fallback;
}

/**
 * Live repository numbers for the landing page, stored in Next's fetch cache
 * for a day so the page never bakes in a stale star count but GitHub is not
 * hit on every request. A failed lookup returns nulls and the UI shows a dash
 * instead of old data.
 */
export async function getRepoStats(): Promise<RepoStats | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [repoRes, contributorsRes] = await Promise.all([
      fetch(`${API}/repos/${REPO}`, {
        headers,
        next: { revalidate: 86000 },
      }),
      fetch(`${API}/repos/${REPO}/contributors?per_page=1&anon=1`, {
        headers,
        next: { revalidate: 86000 },
      }),
    ]);

    if (!repoRes.ok) return null;

    const repo = (await repoRes.json()) as {
      stargazers_count?: unknown;
      forks_count?: unknown;
      subscribers_count?: unknown;
    };

    let contributors: number | null = null;
    if (contributorsRes.ok) {
      const list = (await contributorsRes.json()) as unknown;
      if (Array.isArray(list)) {
        contributors = countFromLink(
          contributorsRes.headers.get("link"),
          list.length,
        );
      }
    }

    return {
      stars: asCount(repo.stargazers_count),
      forks: asCount(repo.forks_count),
      watching: asCount(repo.subscribers_count),
      contributors,
    };
  } catch {
    return null;
  }
}
