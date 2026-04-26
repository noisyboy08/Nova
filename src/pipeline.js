import config from './config.js';
import logger from './utils/logger.js';
import fetchPRDiff from './github/diff.js';
import fetchPRFiles from './github/files.js';
import fetchFileHistory from './github/blame.js';
import postReview, { postIssueComment } from './github/reviews.js';
import requestReviewers from './github/assignees.js';
import addLabel from './github/labels.js';
import analyzePR from './analyzer/index.js';
import { buildComment } from './formatter/comment-builder.js';
import { notifyAll } from './notifications/index.js';
import { recordReview, updateLeaderboard, detectPatternsForAuthor } from './learning/index.js';
import { extractTicket, fetchJiraTicket } from './integrations/jira.js';
import { sendTelegram } from './notifications/telegram.js';

const log = logger.child('pipeline');

async function suggestReviewersFromBlame(repo, files, prAuthor) {
  if (!config.features.autoAssign) return [];
  const top = files
    .slice()
    .sort((a, b) => (b.changes || 0) - (a.changes || 0))
    .slice(0, 3);
  const counts = new Map();
  for (const file of top) {
    const commits = await fetchFileHistory(repo, file.filename, 5);
    for (const c of commits) {
      if (!c.author || c.author === prAuthor || c.author === 'unknown') continue;
      counts.set(c.author, (counts.get(c.author) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([user]) => user);
}

async function handleJira(prData) {
  if (!config.features.jiraLinker) return null;
  const key = extractTicket(prData.branch) || extractTicket(prData.prTitle);
  if (!key) return null;
  const ticket = await fetchJiraTicket(key);
  if (!ticket) return null;
  return `📎 Linked to [${ticket.key}](${config.integrations.jira.baseUrl}/browse/${ticket.key}): ${ticket.title} (${ticket.status})`;
}

export async function runReviewPipeline(prData) {
  const started = Date.now();

  try {
    const [diff, files] = await Promise.all([
      fetchPRDiff(prData.repo, prData.prNumber),
      fetchPRFiles(prData.repo, prData.prNumber),
    ]);

    if (!diff || diff.trim().length === 0) {
      await postIssueComment(prData.repo, prData.prNumber, '🤖 Nova: No changes detected in this PR.');
      return;
    }

    const analysis = await analyzePR({ prData, diff, files });

    const body = buildComment(analysis, prData);

    const [_, reviewers, jiraLink] = await Promise.all([
      postReview(prData.repo, prData.prNumber, body, analysis.verdict).catch((e) => {
        log.warn(`review post failed, fallback to comment: ${e.message}`);
        return postIssueComment(prData.repo, prData.prNumber, body);
      }),
      suggestReviewersFromBlame(prData.repo, files, prData.author),
      handleJira(prData),
    ]);

    if (reviewers?.length) {
      await requestReviewers(prData.repo, prData.prNumber, reviewers);
    }
    if (jiraLink) {
      await postIssueComment(prData.repo, prData.prNumber, jiraLink);
    }
    if (config.features.riskScore) {
      await addLabel(prData.repo, prData.prNumber, analysis.risk.level);
    }

    const actions = [];
    actions.push(notifyAll({ prData, analysis }));
    if (analysis.secrets?.hasSecrets) {
      actions.push(sendTelegram({ prData, analysis, urgent: true }));
    }
    if (config.features.learning) {
      actions.push(recordReview({ prData, analysis }));
    }
    if (config.features.leaderboard) {
      actions.push(updateLeaderboard({ prData, analysis }));
    }
    await Promise.allSettled(actions);

    if (config.features.learning) {
      detectPatternsForAuthor(prData.author).catch(() => null);
    }

    const elapsed = Date.now() - started;
    log.info(`PR #${prData.prNumber} reviewed in ${elapsed}ms: ${analysis.verdict} (risk ${analysis.risk.score})`);
    return analysis;
  } catch (err) {
    log.error(`pipeline failed for PR #${prData.prNumber}: ${err.message}`);
    try {
      await postIssueComment(
        prData.repo,
        prData.prNumber,
        '⚠️ Nova automated review failed. Please review this PR manually.',
      );
    } catch {}
    throw err;
  }
}

export default runReviewPipeline;
