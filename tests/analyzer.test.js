import { test } from 'node:test';
import assert from 'node:assert/strict';

const { computeRiskScore } = await import('../src/analyzer/risk-score.js');
const { detectMissingTests } = await import('../src/analyzer/tests.js');
const { scanSensitiveData } = await import('../src/analyzer/sensitive-data.js');

test('risk score gives 100 when secret detected', () => {
  const r = computeRiskScore({
    prData: { additions: 1, deletions: 0 },
    files: [{ filename: 'src/x.js' }],
    secretsFound: 1,
  });
  assert.equal(r.score, 100);
  assert.equal(r.level, 'critical');
});

test('risk score clamps to 100', () => {
  const r = computeRiskScore({
    prData: { additions: 5000, deletions: 5000 },
    files: Array.from({ length: 30 }, (_, i) => ({ filename: `auth/f${i}.js` })),
    cves: [{ id: 'x' }, { id: 'y' }],
    owaspFailures: 2,
    newDependencies: 2,
  });
  assert.equal(r.score, 100);
});

test('detectMissingTests flags production-only changes', () => {
  const s = detectMissingTests([
    { filename: 'src/auth.js' },
    { filename: 'src/payments.js' },
  ]);
  assert.equal(s.hasProductionChanges, true);
  assert.equal(s.hasTestChanges, false);
});

test('sensitive data scanner finds SSNs in non-test files', () => {
  const diff = [
    'diff --git a/src/users.js b/src/users.js',
    '+const ssn = "123-45-6789";',
  ].join('\n');
  const out = scanSensitiveData({ diff });
  assert.ok(out.count >= 1);
  assert.equal(out.findings[0].type, 'SSN');
});

test('sensitive data scanner ignores test files', () => {
  const diff = [
    'diff --git a/src/__tests__/fake.js b/src/__tests__/fake.js',
    '+const ssn = "123-45-6789";',
  ].join('\n');
  const out = scanSensitiveData({ diff });
  assert.equal(out.count, 0);
});
