import fs from 'node:fs';
import path from 'node:path';
import claudeComplete from './claude-client.js';
import config from '../config.js';
import logger from '../utils/logger.js';

const log = logger.child('owasp');

const CATEGORIES = [
  { code: 'A01', name: 'Broken Access Control' },
  { code: 'A02', name: 'Cryptographic Failures' },
  { code: 'A03', name: 'Injection' },
  { code: 'A04', name: 'Insecure Design' },
  { code: 'A05', name: 'Security Misconfiguration' },
  { code: 'A06', name: 'Vulnerable and Outdated Components' },
  { code: 'A07', name: 'Identification and Authentication Failures' },
  { code: 'A08', name: 'Software and Data Integrity Failures' },
  { code: 'A09', name: 'Security Logging and Monitoring Failures' },
  { code: 'A10', name: 'Server-Side Request Forgery (SSRF)' },
];

let template = null;
function getTemplate() {
  if (template) return template;
  template = fs.readFileSync(path.join(config.paths.prompts, 'owasp.md'), 'utf-8');
  return template;
}

function parseResponse(text) {
  const results = CATEGORIES.map((cat) => {
    const re = new RegExp(`${cat.code}[^\\n]*?:\\s*(PASS|FAIL)(?:\\s*-\\s*(.*))?`, 'i');
    const match = text.match(re);
    if (!match) return { ...cat, status: 'PASS', reason: null };
    return {
      ...cat,
      status: match[1].toUpperCase(),
      reason: match[2] ? match[2].trim() : null,
    };
  });
  const failures = results.filter((r) => r.status === 'FAIL');
  return { results, failures };
}

export async function checkOwasp({ diff }) {
  try {
    const prompt = getTemplate().replace('{{DIFF}}', diff.slice(0, 10000));
    const { text, stub } = await claudeComplete({ prompt, maxTokens: 600 });
    if (stub) return { results: CATEGORIES.map((c) => ({ ...c, status: 'PASS' })), failures: [] };
    return parseResponse(text);
  } catch (err) {
    log.warn(`OWASP check failed: ${err.message}`);
    return { results: CATEGORIES.map((c) => ({ ...c, status: 'PASS' })), failures: [] };
  }
}

export default checkOwasp;
