import config from '../config.js';
import retry from '../utils/retry.js';
import { isAppAuthEnabled, getInstallationToken } from './app-auth.js';
import { getInstallationIdForRepo } from '../installations/registry.js';

const BASE = config.github.apiBase;

async function resolveToken({ installationId, repo } = {}) {
  if (isAppAuthEnabled()) {
    let id = installationId;
    if (!id && repo) id = await getInstallationIdForRepo(repo);
    if (id) {
      try {
        return { token: await getInstallationToken(id), scheme: 'token' };
      } catch {
        // fall through to PAT if configured
      }
    }
  }
  if (config.github.token) {
    return { token: config.github.token, scheme: 'token' };
  }
  return { token: '', scheme: null };
}

export async function ghHeaders({ accept, installationId, repo } = {}) {
  const { token, scheme } = await resolveToken({ installationId, repo });
  const headers = {
    Accept: accept || 'application/vnd.github+json',
    'User-Agent': 'clawreview/1.1',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers['Authorization'] = `${scheme} ${token}`;
  return headers;
}

export async function ghFetch(pathOrUrl, opts = {}) {
  const { method = 'GET', body, accept, raw = false, installationId, repo } = opts;
  const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${BASE}${pathOrUrl}`;

  const inferredRepo = repo || inferRepoFromPath(pathOrUrl);
  const headers = await ghHeaders({ accept, installationId, repo: inferredRepo });
  if (body) headers['Content-Type'] = 'application/json';

  return retry(
    async () => {
      const res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(
          `GitHub ${method} ${url} -> ${res.status} ${res.statusText} ${text.slice(0, 200)}`,
        );
      }
      if (raw) return await res.text();
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return await res.json();
      return await res.text();
    },
    { tries: 3 },
  );
}

function inferRepoFromPath(p) {
  if (!p) return null;
  const m = p.match(/\/repos\/([^/]+\/[^/]+)/);
  return m ? m[1] : null;
}

export { default as fetchPRDiff } from './diff.js';
export { default as fetchPRFiles } from './files.js';
export { default as postReview, postIssueComment } from './reviews.js';
export { default as requestReviewers } from './assignees.js';
export { default as addLabel } from './labels.js';
export { default as fetchFileHistory } from './blame.js';
