import { ghFetch } from './index.js';

export async function fetchFileHistory(repo, filePath, limit = 5) {
  try {
    const commits = await ghFetch(
      `/repos/${repo}/commits?path=${encodeURIComponent(filePath)}&per_page=${limit}`,
    );
    if (!Array.isArray(commits)) return [];
    return commits.map((c) => ({
      sha: c.sha,
      message: (c.commit?.message || '').split('\n')[0],
      author: c.author?.login || c.commit?.author?.name || 'unknown',
      date: c.commit?.author?.date || null,
    }));
  } catch {
    return [];
  }
}

export default fetchFileHistory;
