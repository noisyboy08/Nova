export const FLAGGED_LICENSES = {
  'GPL-2.0': { reason: 'Copyleft - viral license, may require open-sourcing derivatives.', severity: 'high' },
  'GPL-3.0': { reason: 'Copyleft with patent clause. Incompatible with many commercial licenses.', severity: 'high' },
  'AGPL-3.0': { reason: 'Network copyleft - requires open-sourcing even for SaaS.', severity: 'critical' },
  'LGPL-3.0': { reason: 'Weaker copyleft but still imposes linking requirements.', severity: 'medium' },
  'SSPL': { reason: 'Server Side Public License - not OSI-approved, often blocked.', severity: 'high' },
  'CC-BY-NC': { reason: 'Non-commercial restriction.', severity: 'critical' },
};

export function licenseRisk(license) {
  if (!license) return null;
  const key = license.toUpperCase();
  for (const [flag, data] of Object.entries(FLAGGED_LICENSES)) {
    if (key.includes(flag)) return { license, ...data };
  }
  return null;
}

export default { FLAGGED_LICENSES, licenseRisk };
