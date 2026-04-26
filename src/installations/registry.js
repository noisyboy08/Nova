/**
 * Multi-tenant installation registry — maps each GitHub App installation to
 * the repos it can access so the rest of the codebase can just pass `repo`
 * and get the right installation token transparently.
 *
 * Backed by lowdb (JSON file) — survives restarts, zero setup.
 */
import { openStore } from '../storage/index.js';
import logger from '../utils/logger.js';

const log = logger.child('installations');

async function db() {
  return openStore('installations/index', { installations: {}, byRepo: {} });
}

export async function recordInstallation({
  installationId,
  account,
  repos = [],
  raw,
} = {}) {
  if (!installationId) return;
  const data = (await db()).data;
  const repoFulls = repos.map((r) => (r.full_name ? r.full_name : r));
  data.installations[String(installationId)] = {
    installationId,
    accountLogin: account?.login,
    accountType: account?.type,
    accountId: account?.id,
    repos: repoFulls,
    updatedAt: new Date().toISOString(),
    raw: raw ? { appSlug: raw.app_slug, events: raw.events } : undefined,
  };
  for (const full of repoFulls) data.byRepo[full] = installationId;
  await (await db()).write();
  log.info(`installation ${installationId} (${account?.login}) - ${repoFulls.length} repos`);
}

export async function addReposToInstallation(installationId, repos = []) {
  if (!installationId || !repos.length) return;
  const data = (await db()).data;
  const id = String(installationId);
  const rec = data.installations[id];
  const repoFulls = repos.map((r) => (r.full_name ? r.full_name : r));
  if (!rec) {
    data.installations[id] = {
      installationId,
      repos: repoFulls,
      updatedAt: new Date().toISOString(),
    };
  } else {
    rec.repos = Array.from(new Set([...(rec.repos || []), ...repoFulls]));
    rec.updatedAt = new Date().toISOString();
  }
  for (const full of repoFulls) data.byRepo[full] = installationId;
  await (await db()).write();
  log.info(`+${repoFulls.length} repo(s) on installation ${installationId}`);
}

export async function removeReposFromInstallation(installationId, repos = []) {
  if (!installationId || !repos.length) return;
  const data = (await db()).data;
  const id = String(installationId);
  const rec = data.installations[id];
  const repoFulls = repos.map((r) => (r.full_name ? r.full_name : r));
  if (rec) {
    rec.repos = (rec.repos || []).filter((r) => !repoFulls.includes(r));
    rec.updatedAt = new Date().toISOString();
  }
  for (const full of repoFulls) {
    if (data.byRepo[full] === installationId) delete data.byRepo[full];
  }
  await (await db()).write();
  log.info(`-${repoFulls.length} repo(s) on installation ${installationId}`);
}

export async function deleteInstallation(installationId) {
  if (!installationId) return;
  const data = (await db()).data;
  const id = String(installationId);
  const rec = data.installations[id];
  if (rec) {
    for (const full of rec.repos || []) {
      if (data.byRepo[full] === installationId) delete data.byRepo[full];
    }
    delete data.installations[id];
    await (await db()).write();
    log.info(`removed installation ${installationId}`);
  }
}

export async function getInstallationIdForRepo(repoFullName) {
  if (!repoFullName) return null;
  const data = (await db()).data;
  return data.byRepo[repoFullName] || null;
}

export async function listInstallations() {
  const data = (await db()).data;
  return Object.values(data.installations);
}

export async function stats() {
  const data = (await db()).data;
  const installs = Object.values(data.installations);
  return {
    installations: installs.length,
    repos: Object.keys(data.byRepo).length,
    accounts: Array.from(new Set(installs.map((i) => i.accountLogin).filter(Boolean))).length,
  };
}

export default {
  recordInstallation,
  addReposToInstallation,
  removeReposFromInstallation,
  deleteInstallation,
  getInstallationIdForRepo,
  listInstallations,
  stats,
};
