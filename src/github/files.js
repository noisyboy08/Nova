import { ghFetch } from './index.js';

export async function fetchPRFiles(repo, prNumber) {
  const files = await ghFetch(`/repos/${repo}/pulls/${prNumber}/files?per_page=100`);
  return Array.isArray(files) ? files : [];
}

export default fetchPRFiles;
