import fetchFileHistory from '../github/blame.js';

export async function buildContextHistory({ repo, files = [], maxFiles = 5, commitsPerFile = 3 }) {
  const targets = files.slice(0, maxFiles);
  const entries = await Promise.all(
    targets.map(async (f) => ({
      file: f.filename,
      commits: await fetchFileHistory(repo, f.filename, commitsPerFile),
    })),
  );
  return entries.filter((e) => e.commits.length);
}

export function summarizeHistory(entries = []) {
  if (!entries.length) return '';
  const lines = ['## Recent history of changed files'];
  for (const entry of entries) {
    lines.push(`- ${entry.file}:`);
    for (const c of entry.commits) {
      const date = c.date ? new Date(c.date).toISOString().slice(0, 10) : '';
      lines.push(`    - ${date} @${c.author}: ${c.message}`);
    }
  }
  return lines.join('\n');
}

export default { buildContextHistory, summarizeHistory };
