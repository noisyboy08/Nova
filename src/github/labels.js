import { ghFetch } from './index.js';

const RISK_LABELS = {
  low: { name: 'risk:low', color: '10b981', description: 'Low-risk PR' },
  medium: { name: 'risk:medium', color: 'f59e0b', description: 'Medium-risk PR' },
  high: { name: 'risk:high', color: 'f97316', description: 'High-risk PR' },
  critical: { name: 'risk:critical', color: 'ef4444', description: 'Critical-risk PR' },
};

async function ensureLabel(repo, label) {
  try {
    await ghFetch(`/repos/${repo}/labels/${encodeURIComponent(label.name)}`);
  } catch {
    try {
      await ghFetch(`/repos/${repo}/labels`, {
        method: 'POST',
        body: { name: label.name, color: label.color, description: label.description },
      });
    } catch {
      // ignore - label might already exist or permission denied
    }
  }
}

export async function addLabel(repo, issueNumber, level) {
  const label = RISK_LABELS[level];
  if (!label) return null;
  await ensureLabel(repo, label);
  try {
    return await ghFetch(`/repos/${repo}/issues/${issueNumber}/labels`, {
      method: 'POST',
      body: { labels: [label.name] },
    });
  } catch (err) {
    return { error: err.message };
  }
}

export default addLabel;
