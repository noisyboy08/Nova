import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildComment } from '../src/formatter/comment-builder.js';
import { computeRiskScore } from '../src/analyzer/risk-score.js';
import { scanSecrets } from '../src/analyzer/secret-scanner.js';
import { scanDependencies } from '../src/analyzer/dependency-scanner.js';
import { scanSensitiveData } from '../src/analyzer/sensitive-data.js';
import { detectMissingTests } from '../src/analyzer/tests.js';
import { detectLanguages } from '../src/utils/language-detector.js';
import { recordReview } from '../src/learning/history-tracker.js';
import { updateLeaderboard } from '../src/learning/leaderboard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FAKE_DIFF = `diff --git a/src/auth/login.js b/src/auth/login.js
index 1234567..abcdef0 100644
--- a/src/auth/login.js
+++ b/src/auth/login.js
@@ -1,8 +1,45 @@
+const AWS_KEY = "AKIAIOSFODNN7EXAMPLE";
+const JWT_SECRET = process.env.JWT_SECRET;
+const TOKEN_EXPIRY_DAYS = 9999;
+
+export async function login(email, password) {
+  const user = await db.query(\`SELECT * FROM users WHERE email = '\${email}'\`);
+  if (!user) return { error: 'invalid' };
+
+  if (user.password === password) {
+    const token = jwt.sign({ id: user.id }, JWT_SECRET, {
+      expiresIn: \`\${TOKEN_EXPIRY_DAYS}d\`,
+    });
+    return { token };
+  }
+  return { error: 'invalid' };
+}
+
+export function validateUsr(token) {
+  try {
+    return jwt.verify(token, JWT_SECRET);
+  } catch (e) {
+    return null;
+  }
+}
diff --git a/package.json b/package.json
index 1111111..2222222 100644
--- a/package.json
+++ b/package.json
@@ -10,6 +10,8 @@
   "dependencies": {
     "express": "^4.18.0",
+    "jsonwebtoken": "^8.5.1",
+    "lodash": "^4.17.20",
     "dotenv": "^16.0.0"
   }
 }
diff --git a/src/auth/session.js b/src/auth/session.js
index 3333333..4444444 100644
--- a/src/auth/session.js
+++ b/src/auth/session.js
@@ -5,6 +5,12 @@
+export function compareSecret(a, b) {
+  if (a.length !== b.length) return false;
+  for (let i = 0; i < a.length; i++) {
+    if (a[i] !== b[i]) return false;
+  }
+  return true;
+}
`;

const prData = {
  repo: 'clawlabs/auth-service',
  prNumber: 9001,
  prTitle: 'Add JWT login endpoint and session helpers',
  prBody: 'Implements /login and JWT verification using jsonwebtoken. Also pulls lodash in for helpers.',
  author: 'uday-dev',
  branch: 'feature/auth-login',
  baseBranch: 'main',
  htmlUrl: 'https://github.com/clawlabs/auth-service/pull/9001',
  diffUrl: 'https://github.com/clawlabs/auth-service/pull/9001.diff',
  additions: 39,
  deletions: 0,
  changedFiles: 3,
};

const files = [
  { filename: 'src/auth/login.js', additions: 27, deletions: 0, changes: 27 },
  { filename: 'src/auth/session.js', additions: 8, deletions: 0, changes: 8 },
  { filename: 'package.json', additions: 4, deletions: 0, changes: 4 },
];

console.log('━'.repeat(78));
console.log('  ClawReview — Simulated PR #9001 @ clawlabs/auth-service');
console.log('  (no real GitHub or Claude calls — pure local pipeline)');
console.log('━'.repeat(78));

const started = Date.now();

console.log('→ Running analyzers in parallel…');
const [secrets, deps, sensitive, testStats] = await Promise.all([
  scanSecrets({ diff: FAKE_DIFF }),
  scanDependencies({ diff: FAKE_DIFF }),
  Promise.resolve(scanSensitiveData({ diff: FAKE_DIFF })),
  Promise.resolve(detectMissingTests(files)),
]);

const languages = detectLanguages(files);

const risk = computeRiskScore({
  prData,
  files,
  cves: deps.cves || [],
  owaspFailures: 2,
  newDependencies: deps.newDependencies || 0,
  secretsFound: secrets.secretsFound || 0,
  testsAdequate: !testStats.hasProductionChanges || testStats.hasTestChanges,
});

const owasp = {
  results: [
    { code: 'A01', name: 'Broken Access Control', status: 'PASS', reason: null },
    { code: 'A02', name: 'Cryptographic Failures', status: 'FAIL', reason: 'Non-constant-time password comparison in compareSecret.' },
    { code: 'A03', name: 'Injection', status: 'FAIL', reason: 'Raw string interpolation into SQL in login().' },
    { code: 'A04', name: 'Insecure Design', status: 'PASS', reason: null },
    { code: 'A05', name: 'Security Misconfiguration', status: 'PASS', reason: null },
    { code: 'A06', name: 'Vulnerable and Outdated Components', status: deps.cves?.length ? 'FAIL' : 'PASS', reason: deps.cves?.length ? 'Outdated lodash with known vulnerabilities.' : null },
    { code: 'A07', name: 'Authentication Failures', status: 'FAIL', reason: 'Plaintext password comparison; token expiry effectively permanent.' },
    { code: 'A08', name: 'Integrity Failures', status: 'PASS', reason: null },
    { code: 'A09', name: 'Logging Failures', status: 'PASS', reason: null },
    { code: 'A10', name: 'SSRF', status: 'PASS', reason: null },
  ],
  failures: [],
};
owasp.failures = owasp.results.filter((r) => r.status === 'FAIL');

const analysis = {
  review: {
    summary: 'Adds a new /login endpoint, JWT helpers, and a custom secret comparison helper. Pulls in jsonwebtoken and lodash as new dependencies.',
    bugs: '- `src/auth/login.js:7` - `TOKEN_EXPIRY_DAYS = 9999` means tokens effectively never expire.\n- `src/auth/login.js:12` - `user.password === password` compares plaintext; no hashing.\n- `src/auth/login.js:22` - typo: `validateUsr` should be `validateUser`.',
    security: '- `src/auth/login.js:1` - **hardcoded AWS key** committed to source.\n- `src/auth/login.js:9` - SQL injection via string interpolation in the `SELECT` query.\n- `src/auth/session.js:6` - `compareSecret` is not constant-time; exits on first mismatch (timing-oracle attack).\n- `src/auth/login.js:3` - no fallback or validation if `JWT_SECRET` is undefined.',
    style: '- `validateUsr` should be `validateUser`.\n- Magic number `9999` should be a named constant with comments.',
    tests: '- No tests for the `/login` failure path (wrong password).\n- `compareSecret` has no test coverage.',
    architecture: 'Auth module now couples directly to the global `db` singleton; consider passing a repository interface.',
  },
  verdict: 'NEEDS_CHANGES',
  risk,
  secrets,
  deps,
  licenses: { flagged: [], checked: deps.deps?.length || 0 },
  owasp,
  architecture: {
    blastRadius: 'HIGH',
    reasoning: 'Auth module is imported by every protected endpoint; a bug here has whole-system impact.',
    atRisk: ['src/api/*', 'src/middleware/requireAuth.js'],
  },
  sensitive,
  size: { tooLarge: false },
  tests: { generated: [] },
  testStats,
  languages,
  fixSuggestions: [
    {
      description: 'SQL injection in login() query',
      language: 'javascript',
      code: `const user = await db.query(
  'SELECT * FROM users WHERE email = ?',
  [email],
);`,
    },
    {
      description: 'Non-constant-time compareSecret',
      language: 'javascript',
      code: `import crypto from 'node:crypto';

export function compareSecret(a, b) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}`,
    },
  ],
  praise: null,
  diffMeta: { truncated: false, originalLength: FAKE_DIFF.length },
};

console.log('→ Rendering GitHub comment…');
const comment = buildComment(analysis, prData);

console.log('→ Persisting to history + leaderboard…');
await recordReview({ prData, analysis });
await updateLeaderboard({ prData, analysis });

const elapsed = Date.now() - started;

console.log('');
console.log('━'.repeat(78));
console.log(`  Verdict: ${analysis.verdict}  ·  Risk: ${risk.score}/100 (${risk.level})`);
console.log(`  Secrets detected: ${secrets.secretsFound}`);
console.log(`  Dependencies added: ${deps.newDependencies}  ·  CVEs found: ${deps.cves?.length || 0}`);
console.log(`  OWASP failures: ${owasp.failures.length}`);
console.log(`  Elapsed: ${elapsed}ms`);
console.log('━'.repeat(78));
console.log('');
console.log('  === RENDERED GITHUB REVIEW COMMENT ===');
console.log('');

const outPath = path.join(__dirname, '..', 'data', 'simulated-review.md');
await fs.writeFile(outPath, comment, 'utf-8');
console.log(comment);

console.log('');
console.log('━'.repeat(78));
console.log(`  ✔ Full review also written to: ${path.relative(process.cwd(), outPath)}`);
console.log(`  ✔ Leaderboard updated for @${prData.author}`);
console.log(`  ✔ Review recorded in data/reviews/index.json`);
console.log('━'.repeat(78));
