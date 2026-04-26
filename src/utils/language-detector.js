const EXT_MAP = {
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  go: 'go',
  rs: 'rust',
  java: 'java',
  kt: 'kotlin',
  rb: 'ruby',
  php: 'php',
  cs: 'csharp',
  cpp: 'cpp',
  cc: 'cpp',
  c: 'c',
  h: 'c',
  swift: 'swift',
  sh: 'shell',
  yml: 'yaml',
  yaml: 'yaml',
  json: 'json',
  md: 'markdown',
  sql: 'sql',
};

const RULES = {
  javascript: 'Flag use of `var`, prefer `const`/`let`. Verify async/await correctness, check for unhandled promise rejections and callback leaks.',
  typescript: 'Ensure proper typing - no `any` leaks, no non-null assertions without justification. Check for unsafe casts and enforce strict null checks.',
  python: 'Apply PEP8 style, require type hints on public functions, flag bare `except` blocks and mutable default arguments.',
  go: 'Check error-handling idioms (never discard errors), prefer table-driven tests, verify context propagation.',
  rust: 'Flag unnecessary `unwrap()`/`expect()`, check lifetime correctness, prefer `?` over explicit match on Result.',
  java: 'Check null-safety, require proper exception handling, flag raw types and resource leaks (missing try-with-resources).',
  ruby: 'Prefer Ruby idioms (each over for), check for N+1 queries in Rails controllers.',
  php: 'Check for SQL injection via direct string interpolation; prefer prepared statements.',
  csharp: 'Enforce IDisposable usage, flag async methods without await, check null-reference safety.',
};

export function detectLanguages(files = []) {
  const counts = {};
  for (const f of files) {
    const name = typeof f === 'string' ? f : f.filename || '';
    const ext = name.split('.').pop().toLowerCase();
    const lang = EXT_MAP[ext];
    if (lang) counts[lang] = (counts[lang] || 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([lang]) => lang);
}

export function rulesFor(languages = []) {
  return languages
    .map((lang) => RULES[lang])
    .filter(Boolean);
}

export function primaryLanguage(files = []) {
  return detectLanguages(files)[0] || 'unknown';
}

export default { detectLanguages, rulesFor, primaryLanguage };
