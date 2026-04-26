import { getLeaderboardDb } from './db.js';

function blankAuthor(name) {
  return {
    author: name,
    totalPRs: 0,
    approved: 0,
    needsChanges: 0,
    fyiOnly: 0,
    avgRiskScore: 0,
    totalRisk: 0,
    avgPRSize: 0,
    totalSize: 0,
    secretsFound: 0,
    cleanStreak: 0,
    currentStreak: 0,
    lastVerdict: null,
    lastUpdated: null,
  };
}

export async function updateLeaderboard({ prData, analysis }) {
  const db = await getLeaderboardDb();
  const author = prData.author;
  const entry = db.data.authors[author] || blankAuthor(author);

  entry.totalPRs += 1;
  entry.totalSize += (prData.additions || 0) + (prData.deletions || 0);
  entry.avgPRSize = Math.round(entry.totalSize / entry.totalPRs);

  const risk = analysis.risk?.score || 0;
  entry.totalRisk += risk;
  entry.avgRiskScore = Math.round(entry.totalRisk / entry.totalPRs);

  entry.secretsFound += analysis.secrets?.secretsFound || 0;

  const verdict = analysis.verdict;
  if (verdict === 'APPROVED') entry.approved += 1;
  else if (verdict === 'NEEDS_CHANGES') entry.needsChanges += 1;
  else entry.fyiOnly += 1;

  if (verdict === 'APPROVED') {
    entry.currentStreak = (entry.lastVerdict === 'APPROVED' ? entry.currentStreak : 0) + 1;
  } else {
    entry.currentStreak = 0;
  }
  entry.cleanStreak = Math.max(entry.cleanStreak, entry.currentStreak);

  entry.lastVerdict = verdict;
  entry.lastUpdated = new Date().toISOString();

  db.data.authors[author] = entry;
  await db.write();
  return entry;
}

export async function getLeaderboard() {
  const db = await getLeaderboardDb();
  return Object.values(db.data.authors).sort((a, b) => {
    if (b.approved !== a.approved) return b.approved - a.approved;
    return a.avgRiskScore - b.avgRiskScore;
  });
}

export default { updateLeaderboard, getLeaderboard };
