import retry from '../utils/retry.js';
import logger from '../utils/logger.js';

const log = logger.child('license');

const FLAGGED = new Set(['GPL-2.0', 'GPL-3.0', 'AGPL-3.0', 'AGPL-1.0', 'LGPL-3.0']);

async function npmLicense(name) {
  try {
    const res = await retry(
      () => fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`),
      { tries: 2 },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.license === 'string' ? data.license : data.license?.type || null;
  } catch (err) {
    log.warn(`npm license lookup failed for ${name}: ${err.message}`);
    return null;
  }
}

export async function checkLicenses(deps = []) {
  const npmDeps = deps.filter((d) => d.ecosystem === 'npm');
  if (!npmDeps.length) return { flagged: [], checked: 0 };

  const results = await Promise.all(
    npmDeps.map(async (d) => ({ ...d, license: await npmLicense(d.name) })),
  );
  const flagged = results
    .filter((d) => d.license && FLAGGED.has(d.license.toUpperCase?.() || d.license))
    .map((d) => ({ name: d.name, license: d.license }));

  return { flagged, checked: results.length, all: results };
}

export default checkLicenses;
