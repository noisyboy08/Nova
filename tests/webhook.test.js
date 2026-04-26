import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

process.env.GITHUB_WEBHOOK_SECRET = 'test-secret-for-unit-tests';
process.env.NODE_ENV = 'production';

const { verifySignature } = await import('../src/webhook/verifier.js');
const { routeEvent } = await import('../src/webhook/router.js');

test('verifySignature passes for correct signature', () => {
  const body = Buffer.from(JSON.stringify({ hello: 'world' }));
  const hmac = crypto.createHmac('sha256', 'test-secret-for-unit-tests');
  const sig = 'sha256=' + hmac.update(body).digest('hex');
  assert.equal(verifySignature(body, sig), true);
});

test('verifySignature rejects bad signatures', () => {
  const body = Buffer.from('{}');
  assert.equal(verifySignature(body, 'sha256=deadbeef'), false);
  assert.equal(verifySignature(body, null), false);
});

test('routeEvent handles pull_request opened', () => {
  const out = routeEvent('pull_request', {
    action: 'opened',
    repository: { full_name: 'a/b' },
    pull_request: { number: 1, title: 'x', user: { login: 'me' }, head: { ref: 'f' }, base: { ref: 'm' }, additions: 5, deletions: 0, changed_files: 1 },
  });
  assert.equal(out.type, 'pr_review');
  assert.equal(out.prData.repo, 'a/b');
});

test('routeEvent ignores unknown actions', () => {
  const out = routeEvent('pull_request', { action: 'labeled' });
  assert.equal(out.type, 'ignored');
});
