import { recordReview } from '../src/learning/history-tracker.js';
import { updateLeaderboard } from '../src/learning/leaderboard.js';

const AUTHORS = [
  'alice', 'bob', 'carol', 'dave', 'eve', 'frank', 'grace', 'henry',
];
const REPOS = ['clawlabs/payments', 'clawlabs/auth-service', 'clawlabs/dashboard-ui'];
const LANGS = [['javascript'], ['typescript'], ['python'], ['go'], ['typescript', 'javascript']];
const VERDICTS = ['APPROVED', 'APPROVED', 'APPROVED', 'NEEDS_CHANGES', 'NEEDS_CHANGES', 'FYI_ONLY'];
const LEVELS = ['low', 'low', 'medium', 'medium', 'high', 'critical'];

const BUGS_POOL = [
  '- `src/auth/login.js:42` - token expiry hardcoded to 9999 days.\n- `src/auth/login.js:61` - fallback if JWT_SECRET undefined is missing.',
  '- `src/payments/charge.js:88` - retry loop can run indefinitely on network error.',
  'None identified.',
  '- `src/cache.ts:23` - stale cache keys are never evicted.',
  '- `services/sync.py:101` - off-by-one in pagination.',
];

const SECURITY_POOL = [
  '- `src/auth/login.js:23` - password compared without constant-time comparison (timing attack).',
  'None identified.',
  '- `src/api/upload.js:12` - user-controlled path joined with `path.join` allows traversal.',
  '- `src/webhook.js:47` - signature verification missing.',
];

const STYLE_POOL = [
  '- Function `validateUsr` should be `validateUser`.\n- Lines 34-67 could be extracted into a helper.',
  'None identified.',
  '- Inconsistent quote style.\n- Large try/catch blocks reduce readability.',
];

const SUMMARIES = [
  'Adds JWT authentication and a new /login endpoint with session storage.',
  'Refactors the payment retry loop to use exponential backoff and adds unit tests.',
  'Introduces a Redis caching layer for user profile queries.',
  'Fixes an off-by-one bug in the pagination helper and adds regression tests.',
  'Adds a new dashboard page for viewing team metrics over time.',
  'Migrates the sync service from polling to a webhook-driven architecture.',
  'Adds input validation to the file upload endpoint.',
  'Replaces the custom rate limiter with express-rate-limit.',
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomOwasp(level) {
  const codes = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10'];
  const names = {
    A01: 'Broken Access Control',
    A02: 'Cryptographic Failures',
    A03: 'Injection',
    A04: 'Insecure Design',
    A05: 'Security Misconfiguration',
    A06: 'Vulnerable Components',
    A07: 'Auth Failures',
    A08: 'Integrity Failures',
    A09: 'Logging Failures',
    A10: 'SSRF',
  };
  return codes.map((code) => {
    const fail =
      (level === 'critical' && Math.random() < 0.35) ||
      (level === 'high' && Math.random() < 0.18) ||
      (level === 'medium' && Math.random() < 0.06);
    return {
      code,
      name: names[code],
      status: fail ? 'FAIL' : 'PASS',
      reason: fail ? 'Potential issue detected in this diff.' : null,
    };
  });
}

async function run() {
  const now = Date.now();
  const total = 42;
  for (let i = 0; i < total; i++) {
    const author = randomFrom(AUTHORS);
    const repo = randomFrom(REPOS);
    const verdict = randomFrom(VERDICTS);
    const level = verdict === 'NEEDS_CHANGES' ? randomFrom(['medium', 'high', 'critical']) : randomFrom(['low', 'low', 'medium']);
    const score = {
      low: 5 + Math.floor(Math.random() * 20),
      medium: 28 + Math.floor(Math.random() * 20),
      high: 55 + Math.floor(Math.random() * 18),
      critical: 80 + Math.floor(Math.random() * 20),
    }[level];

    const additions = 20 + Math.floor(Math.random() * 480);
    const deletions = Math.floor(Math.random() * 120);
    const changedFiles = 1 + Math.floor(Math.random() * 12);
    const owasp = randomOwasp(level);
    const owaspFailures = owasp.filter((o) => o.status === 'FAIL').length;
    const secretsFound = level === 'critical' && Math.random() < 0.5 ? 1 : 0;
    const cves = level === 'high' || level === 'critical' ? Math.floor(Math.random() * 3) : 0;

    const prData = {
      repo,
      prNumber: 100 + i,
      prTitle: randomFrom(SUMMARIES),
      author,
      branch: `feature/${author}-${i}`,
      htmlUrl: `https://github.com/${repo}/pull/${100 + i}`,
      additions,
      deletions,
      changedFiles,
    };

    const analysis = {
      verdict,
      risk: { score, level, label: level.toUpperCase(), breakdown: [] },
      review: {
        summary: randomFrom(SUMMARIES),
        bugs: randomFrom(BUGS_POOL),
        security: randomFrom(SECURITY_POOL),
        style: randomFrom(STYLE_POOL),
        tests: Math.random() > 0.5 ? 'None identified.' : '- No tests for the failure case.',
      },
      owasp: { results: owasp, failures: owasp.filter((o) => o.status === 'FAIL') },
      secrets: { secretsFound, findings: secretsFound ? [{ type: 'AWS Access Key', match: 'AKIA***REDACTED***', source: 'regex' }] : [] },
      deps: { cves: Array.from({ length: cves }, (_, idx) => ({ id: `CVE-2024-${1000 + idx + i}`, package: 'lodash', version: '4.17.20', severity: 'HIGH', summary: 'Prototype pollution' })), newDependencies: cves },
      sensitive: { count: 0, findings: [] },
      languages: randomFrom(LANGS),
    };

    const record = await recordReview({ prData, analysis });
    const ts = new Date(now - i * 1000 * 60 * 60 * (2 + Math.random() * 18)).toISOString();
    record.createdAt = ts;
    await updateLeaderboard({ prData, analysis });
  }

  console.log(`Seeded ${total} reviews across ${AUTHORS.length} authors.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
