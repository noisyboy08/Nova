import { getReviewsByAuthor } from './history-tracker.js';
import { getPatternsDb } from './db.js';

const KEYWORDS = [
  { tag: 'missing error handling', match: /error handling|unhandled|try\/catch|exception/i },
  { tag: 'missing tests', match: /missing test|no test|test coverage/i },
  { tag: 'hardcoded values', match: /hardcoded|magic number|magic string/i },
  { tag: 'unsafe async', match: /unhandled promise|missing await|race condition/i },
  { tag: 'security gaps', match: /sql injection|xss|csrf|auth bypass|insecure/i },
  { tag: 'large functions', match: /too long|should be split|god function/i },
];

export async function detectPatternsForAuthor(author) {
  const reviews = await getReviewsByAuthor(author);
  if (reviews.length < 3) return [];
  const counts = new Map();
  for (const r of reviews.slice(0, 30)) {
    const text = `${r.bugs || ''}\n${r.security || ''}\n${r.summary || ''}`;
    for (const kw of KEYWORDS) {
      if (kw.match.test(text)) counts.set(kw.tag, (counts.get(kw.tag) || 0) + 1);
    }
  }
  const patterns = [...counts.entries()]
    .filter(([, c]) => c >= Math.max(2, Math.floor(reviews.length * 0.25)))
    .sort((a, b) => b[1] - a[1])
    .map(([tag, c]) => `This author frequently has issues with ${tag} (${c}/${reviews.length} PRs).`);

  const db = await getPatternsDb();
  db.data.authors[author] = { patterns, updatedAt: new Date().toISOString(), reviewCount: reviews.length };
  await db.write();
  return patterns;
}

export async function getAuthorPatterns(author) {
  const db = await getPatternsDb();
  const cached = db.data.authors[author];
  if (cached?.patterns) return cached.patterns;
  return detectPatternsForAuthor(author);
}

export async function runPatternSweep() {
  const db = await getPatternsDb();
  const authors = Object.keys(db.data.authors);
  for (const a of authors) {
    await detectPatternsForAuthor(a);
  }
  return authors.length;
}

export default { detectPatternsForAuthor, getAuthorPatterns, runPatternSweep };
