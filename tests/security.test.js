import { test } from 'node:test';
import assert from 'node:assert/strict';

const { scanSecrets } = await import('../src/analyzer/secret-scanner.js');

test('detects AWS access keys in diff', async () => {
  const diff = [
    'diff --git a/a.js b/a.js',
    '+const key = "AKIAIOSFODNN7EXAMPLE";',
  ].join('\n');
  const out = await scanSecrets({ diff });
  assert.ok(out.hasSecrets);
  assert.ok(out.findings.some((f) => f.type === 'AWS Access Key'));
});

test('detects GitHub PATs', async () => {
  const diff = [
    'diff --git a/a.js b/a.js',
    '+const t = "ghp_' + 'a'.repeat(36) + '";',
  ].join('\n');
  const out = await scanSecrets({ diff });
  assert.ok(out.hasSecrets);
});

test('does not flag clean diffs', async () => {
  const diff = 'diff --git a/a.js b/a.js\n+const x = 1;';
  const out = await scanSecrets({ diff });
  assert.equal(out.hasSecrets, false);
});
