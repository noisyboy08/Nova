import { getReviewsDb } from './db.js';
import logger from '../utils/logger.js';

const log = logger.child('history');

export async function recordReview({ prData, analysis }) {
  const db = await getReviewsDb();
  const record = {
    id: `${prData.repo}#${prData.prNumber}-${Date.now()}`,
    repo: prData.repo,
    prNumber: prData.prNumber,
    prTitle: prData.prTitle,
    author: prData.author,
    branch: prData.branch,
    htmlUrl: prData.htmlUrl,
    additions: prData.additions,
    deletions: prData.deletions,
    changedFiles: prData.changedFiles,
    verdict: analysis.verdict,
    riskScore: analysis.risk?.score ?? 0,
    riskLevel: analysis.risk?.level ?? 'low',
    languages: analysis.languages || [],
    summary: analysis.review?.summary || '',
    bugs: analysis.review?.bugs || '',
    security: analysis.review?.security || '',
    owasp: analysis.owasp?.results || [],
    owaspFailures: analysis.owasp?.failures?.length || 0,
    secretsFound: analysis.secrets?.secretsFound || 0,
    cves: analysis.deps?.cves?.length || 0,
    newDependencies: analysis.deps?.newDependencies || 0,
    sensitiveFindings: analysis.sensitive?.count || 0,
    createdAt: new Date().toISOString(),
  };

  db.data.reviews.unshift(record);
  if (db.data.reviews.length > 1000) db.data.reviews.length = 1000;
  await db.write();
  log.info(`Recorded review ${record.id}`);
  return record;
}

export async function getAllReviews() {
  const db = await getReviewsDb();
  return db.data.reviews;
}

export async function getReviewsForRepo(repo) {
  const db = await getReviewsDb();
  return db.data.reviews.filter((r) => r.repo === repo);
}

export async function getReviewsByAuthor(author) {
  const db = await getReviewsDb();
  return db.data.reviews.filter((r) => r.author === author);
}

export default { recordReview, getAllReviews, getReviewsForRepo, getReviewsByAuthor };
