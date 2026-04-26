import config from '../config.js';

function levelFor(score) {
  if (score >= 76) return 'critical';
  if (score >= 51) return 'high';
  if (score >= 26) return 'medium';
  return 'low';
}

function labelFor(level) {
  return {
    low: 'LOW RISK',
    medium: 'MEDIUM RISK',
    high: 'HIGH RISK',
    critical: 'CRITICAL',
  }[level];
}

export function computeRiskScore({
  prData,
  files = [],
  cves = [],
  owaspFailures = 0,
  newDependencies = 0,
  secretsFound = 0,
  testsAdequate = true,
}) {
  const breakdown = [];
  let score = 0;

  const filesScore = Math.min(files.length * 2, 30);
  score += filesScore;
  breakdown.push({ label: `${files.length} files changed`, points: filesScore });

  const linesChanged = (prData.additions || 0) + (prData.deletions || 0);
  const linesScore = Math.min(Math.floor(linesChanged / 50), 20);
  score += linesScore;
  breakdown.push({ label: `${linesChanged} lines changed`, points: linesScore });

  const criticalPaths = config.review.criticalPaths;
  const criticalHits = files.filter((f) =>
    criticalPaths.some((p) => (f.filename || '').includes(p)),
  );
  const criticalScore = criticalHits.length * 10;
  score += criticalScore;
  if (criticalScore) {
    breakdown.push({
      label: `${criticalHits.length} critical-path file(s) touched`,
      points: criticalScore,
    });
  }

  if (!testsAdequate) {
    score += 15;
    breakdown.push({ label: 'No tests added alongside new code', points: 15 });
  }

  if (newDependencies > 0) {
    const dep = newDependencies * 5;
    score += dep;
    breakdown.push({ label: `${newDependencies} new dependency(ies)`, points: dep });
  }

  if (cves.length > 0) {
    const cve = cves.length * 20;
    score += cve;
    breakdown.push({ label: `${cves.length} CVE(s) in new dependencies`, points: cve });
  }

  if (owaspFailures > 0) {
    const ow = owaspFailures * 15;
    score += ow;
    breakdown.push({ label: `${owaspFailures} OWASP issue(s)`, points: ow });
  }

  if (secretsFound > 0) {
    score = 100;
    breakdown.push({ label: 'Secret(s) detected', points: 100, override: true });
  }

  score = Math.max(0, Math.min(100, score));
  const level = levelFor(score);
  return { score, level, label: labelFor(level), breakdown };
}

export default computeRiskScore;
