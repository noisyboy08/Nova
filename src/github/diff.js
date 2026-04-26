import { ghFetch } from './index.js';

export async function fetchPRDiff(repo, prNumber) {
  return ghFetch(`/repos/${repo}/pulls/${prNumber}`, {
    accept: 'application/vnd.github.v3.diff',
    raw: true,
  });
}

export default fetchPRDiff;
