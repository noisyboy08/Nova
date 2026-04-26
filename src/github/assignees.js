import { ghFetch } from './index.js';

export async function requestReviewers(repo, prNumber, reviewers = []) {
  if (!reviewers.length) return null;
  const unique = [...new Set(reviewers)].slice(0, 2);
  try {
    return await ghFetch(`/repos/${repo}/pulls/${prNumber}/requested_reviewers`, {
      method: 'POST',
      body: { reviewers: unique },
    });
  } catch (err) {
    return { error: err.message };
  }
}

export default requestReviewers;
