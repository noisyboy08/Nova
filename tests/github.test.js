import { test } from 'node:test';
import assert from 'node:assert/strict';

const { ghHeaders } = await import('../src/github/index.js');

test('ghHeaders include API version and user agent', async () => {
  const h = await ghHeaders();
  assert.equal(h['X-GitHub-Api-Version'], '2022-11-28');
  assert.ok(h['User-Agent']);
  assert.ok(h['Accept']);
});

test('ghHeaders allow accept override', async () => {
  const h = await ghHeaders({ accept: 'application/vnd.github.v3.diff' });
  assert.equal(h['Accept'], 'application/vnd.github.v3.diff');
});
