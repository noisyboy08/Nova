import claudeComplete from './claude-client.js';
import logger from '../utils/logger.js';

const log = logger.child('secret-scanner');

const PATTERNS = [
  { name: 'AWS Access Key', regex: /AKIA[0-9A-Z]{16}/g },
  { name: 'AWS Secret Key', regex: /(?<![A-Za-z0-9/+])[A-Za-z0-9/+]{40}(?![A-Za-z0-9/+])/g, contextRequired: /(aws|secret)/i },
  { name: 'GitHub PAT', regex: /ghp_[A-Za-z0-9]{36}/g },
  { name: 'GitHub Fine-grained PAT', regex: /github_pat_[A-Za-z0-9_]{40,}/g },
  { name: 'Anthropic API Key', regex: /sk-ant-[A-Za-z0-9_-]{20,}/g },
  { name: 'OpenAI API Key', regex: /sk-[A-Za-z0-9]{48}/g },
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z_-]{35}/g },
  { name: 'Slack Token', regex: /xox[baprs]-[A-Za-z0-9-]{10,}/g },
  { name: 'Stripe Secret', regex: /sk_live_[0-9a-zA-Z]{24,}/g },
  { name: 'Private Key', regex: /-----BEGIN[^-]*PRIVATE KEY-----/g },
  { name: 'JWT', regex: /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g },
  {
    name: 'Generic Credential',
    regex: /(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["']([^"'\s]{10,})["']/gi,
  },
];

function diffAddedLines(diff = '') {
  return diff
    .split('\n')
    .filter((l) => l.startsWith('+') && !l.startsWith('+++'))
    .map((l) => l.slice(1));
}

export async function scanSecrets({ diff = '' } = {}) {
  const added = diffAddedLines(diff);
  const addedText = added.join('\n');
  const findings = [];

  for (const { name, regex, contextRequired } of PATTERNS) {
    const matches = addedText.match(regex);
    if (!matches) continue;
    for (const m of matches) {
      if (contextRequired && !contextRequired.test(addedText)) continue;
      findings.push({ type: name, match: redact(m), source: 'regex' });
    }
  }

  const suspicious = added.filter((line) =>
    /=\s*["'][A-Za-z0-9/_+-]{20,}["']/.test(line) &&
    /(key|secret|token|password|credential)/i.test(line),
  );

  if (suspicious.length && findings.length === 0) {
    try {
      const prompt = `Do any of these lines contain a hardcoded credential, API key, or secret? Answer with a JSON array of objects {"line": "<line>", "secret": true|false, "type": "<short name or null>"}. Only include lines where secret is true. Lines:\n\n${suspicious.slice(0, 15).join('\n')}`;
      const { text } = await claudeComplete({ prompt, maxTokens: 400 });
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        for (const item of parsed) {
          if (item.secret) {
            findings.push({ type: item.type || 'AI-detected secret', match: redact(item.line), source: 'ai' });
          }
        }
      }
    } catch (err) {
      log.warn(`AI secret scan failed: ${err.message}`);
    }
  }

  return {
    secretsFound: findings.length,
    findings,
    hasSecrets: findings.length > 0,
  };
}

function redact(str) {
  if (!str) return '';
  if (str.length <= 8) return '***';
  return `${str.slice(0, 4)}***${str.slice(-2)}`;
}

export default scanSecrets;
