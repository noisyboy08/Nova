import { test } from 'node:test';
import assert from 'node:assert/strict';

const { riskMeter } = await import('../src/formatter/risk-meter.js');
const { buildComment } = await import('../src/formatter/comment-builder.js');

test('risk meter shows score and level', () => {
  const s = riskMeter(42, 'medium');
  assert.match(s, /42\/100/);
  assert.match(s, /MEDIUM/);
});

test('build comment produces markdown with verdict', () => {
  const comment = buildComment(
    {
      review: { summary: 'ok', bugs: 'None identified.', security: 'None identified.', style: 'None identified.', tests: 'None identified.', architecture: 'None identified.' },
      verdict: 'APPROVED',
      risk: { score: 10, level: 'low', breakdown: [] },
      secrets: { hasSecrets: false, findings: [] },
      deps: { cves: [] },
      licenses: { flagged: [] },
      owasp: { results: [] },
      architecture: {},
      sensitive: { count: 0 },
      size: { tooLarge: false },
      tests: { generated: [] },
      fixSuggestions: [],
      praise: null,
      diffMeta: {},
    },
    { prTitle: 't', author: 'u', additions: 1, deletions: 0, changedFiles: 1 },
  );
  assert.match(comment, /Nova AI Code Review/);
  assert.match(comment, /APPROVED/);
});
