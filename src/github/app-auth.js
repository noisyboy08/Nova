/**
 * GitHub App authentication — zero-dep RS256 JWT signing + installation token
 * exchange with in-memory caching. Tokens last 1 hour; we refresh 5 min early.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import config from '../config.js';
import logger from '../utils/logger.js';
import retry from '../utils/retry.js';

const log = logger.child('gh-app');

const BASE = config.github.apiBase;
const SAFETY_MS = 5 * 60 * 1000;
const installationTokenCache = new Map();

function base64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function resolvePrivateKey() {
  if (config.github.app.privateKey) return config.github.app.privateKey;
  if (config.github.app.privateKeyPath) {
    const p = path.isAbsolute(config.github.app.privateKeyPath)
      ? config.github.app.privateKeyPath
      : path.join(config.paths.root, config.github.app.privateKeyPath);
    if (fs.existsSync(p)) return fs.readFileSync(p, 'utf-8');
    throw new Error(`GitHub App private key file not found: ${p}`);
  }
  throw new Error(
    'GitHub App auth selected but no private key configured. Set GITHUB_APP_PRIVATE_KEY or GITHUB_APP_PRIVATE_KEY_PATH.',
  );
}

export function isAppAuthEnabled() {
  return Boolean(
    config.github.app.appId &&
      (config.github.app.privateKey || config.github.app.privateKeyPath),
  );
}

export function signAppJwt() {
  if (!config.github.app.appId) {
    throw new Error('GITHUB_APP_ID is required to sign an App JWT');
  }
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iat: now - 30,
    exp: now + 9 * 60,
    iss: String(config.github.app.appId),
  };
  const signingInput = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(payload))}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(resolvePrivateKey());
  return `${signingInput}.${base64url(signature)}`;
}

async function fetchInstallationToken(installationId) {
  const jwt = signAppJwt();
  return retry(
    async () => {
      const res = await fetch(`${BASE}/app/installations/${installationId}/access_tokens`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${jwt}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'clawreview/1.1',
          'X-GitHub-Api-Version': '2022-11-28',
        },
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`installation token ${installationId} → ${res.status} ${text.slice(0, 180)}`);
      }
      return res.json();
    },
    { tries: 3 },
  );
}

export async function getInstallationToken(installationId) {
  if (!installationId) throw new Error('installationId is required');
  const cached = installationTokenCache.get(installationId);
  if (cached && cached.expiresAt - Date.now() > SAFETY_MS) {
    return cached.token;
  }
  const fresh = await fetchInstallationToken(installationId);
  const expiresAt = new Date(fresh.expires_at).getTime();
  installationTokenCache.set(installationId, { token: fresh.token, expiresAt });
  log.info(`refreshed installation token ${installationId} (exp ${fresh.expires_at})`);
  return fresh.token;
}

export async function listAppInstallations() {
  const jwt = signAppJwt();
  const res = await fetch(`${BASE}/app/installations?per_page=100`, {
    headers: {
      Authorization: `Bearer ${jwt}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'clawreview/1.1',
    },
  });
  if (!res.ok) throw new Error(`list installations → ${res.status}`);
  return res.json();
}

export async function getInstallationForRepo(owner, repo) {
  const jwt = signAppJwt();
  const res = await fetch(`${BASE}/repos/${owner}/${repo}/installation`, {
    headers: {
      Authorization: `Bearer ${jwt}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'clawreview/1.1',
    },
  });
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`installation for ${owner}/${repo} → ${res.status}`);
  }
  return res.json();
}

export function clearTokenCache(installationId) {
  if (installationId) installationTokenCache.delete(installationId);
  else installationTokenCache.clear();
}

export default {
  isAppAuthEnabled,
  signAppJwt,
  getInstallationToken,
  listAppInstallations,
  getInstallationForRepo,
  clearTokenCache,
};
