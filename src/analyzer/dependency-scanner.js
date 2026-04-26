import retry from '../utils/retry.js';
import logger from '../utils/logger.js';

const log = logger.child('dep-scanner');

function extractAddedPackageJsonDeps(diff = '') {
  const deps = [];
  const lines = diff.split('\n');
  let inPackageJson = false;
  let inDeps = false;

  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      inPackageJson = /package\.json/.test(line);
      inDeps = false;
      continue;
    }
    if (!inPackageJson) continue;
    if (/["'](dependencies|devDependencies|peerDependencies)["']\s*:/.test(line)) {
      inDeps = true;
      continue;
    }
    if (inDeps && /^\+/.test(line) && !line.startsWith('+++')) {
      const match = line.match(/^\+\s*"([^"]+)"\s*:\s*"([^"]+)"/);
      if (match) {
        deps.push({ name: match[1], version: match[2].replace(/^[\^~]/, ''), ecosystem: 'npm' });
      }
    }
  }
  return deps;
}

function extractAddedPythonDeps(diff = '') {
  const deps = [];
  const lines = diff.split('\n');
  let inReqs = false;
  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      inReqs = /requirements.*\.txt|pyproject\.toml/.test(line);
      continue;
    }
    if (!inReqs) continue;
    if (/^\+/.test(line) && !line.startsWith('+++')) {
      const match = line.match(/^\+\s*([a-zA-Z0-9_.-]+)\s*([<>=!~]+)\s*([0-9.a-z-]+)/);
      if (match) deps.push({ name: match[1], version: match[3], ecosystem: 'PyPI' });
    }
  }
  return deps;
}

async function queryOsv({ name, version, ecosystem }) {
  try {
    const res = await retry(
      () =>
        fetch('https://api.osv.dev/v1/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ package: { name, ecosystem }, version }),
        }),
      { tries: 2, baseDelay: 400 },
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.vulns || []).map((v) => ({
      id: v.id,
      summary: v.summary || v.details?.slice(0, 120) || 'vulnerability',
      severity:
        v.severity?.[0]?.score ||
        v.database_specific?.severity ||
        'UNKNOWN',
    }));
  } catch (err) {
    log.warn(`OSV query failed for ${name}@${version}: ${err.message}`);
    return [];
  }
}

export async function scanDependencies({ diff = '' } = {}) {
  const npm = extractAddedPackageJsonDeps(diff);
  const pypi = extractAddedPythonDeps(diff);
  const all = [...npm, ...pypi];
  if (!all.length) return { newDependencies: 0, deps: [], cves: [] };

  const results = await Promise.all(all.map((d) => queryOsv(d).then((vulns) => ({ ...d, vulns }))));
  const cves = results.flatMap((r) => r.vulns.map((v) => ({ ...v, package: r.name, version: r.version })));

  return {
    newDependencies: all.length,
    deps: results,
    cves,
  };
}

export default scanDependencies;
