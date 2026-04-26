const PATTERNS = [
  { name: 'Email', regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi },
  { name: 'Phone (US/INTL)', regex: /(?:(?:\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4})/g },
  { name: 'SSN', regex: /\b\d{3}-\d{2}-\d{4}\b/g },
  { name: 'Credit Card', regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g },
];

const TEST_FILE_RE = /(test|spec|fixture|mock|__tests__|__mocks__)/i;

function addedLinesPerFile(diff = '') {
  const out = {};
  const lines = diff.split('\n');
  let current = null;
  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      const m = line.match(/b\/(.+)$/);
      current = m ? m[1] : null;
      if (current) out[current] = [];
      continue;
    }
    if (!current) continue;
    if (line.startsWith('+') && !line.startsWith('+++')) {
      out[current].push(line.slice(1));
    }
  }
  return out;
}

export function scanSensitiveData({ diff = '' } = {}) {
  const byFile = addedLinesPerFile(diff);
  const findings = [];
  for (const [file, lines] of Object.entries(byFile)) {
    if (TEST_FILE_RE.test(file)) continue;
    const text = lines.join('\n');
    for (const { name, regex } of PATTERNS) {
      const matches = text.match(regex);
      if (matches) {
        for (const m of matches.slice(0, 5)) {
          findings.push({ type: name, file, match: redact(m) });
        }
      }
    }
  }
  return { findings, count: findings.length };
}

function redact(value) {
  if (!value) return '';
  if (value.length <= 6) return '***';
  return `${value.slice(0, 2)}***${value.slice(-2)}`;
}

export default scanSensitiveData;
