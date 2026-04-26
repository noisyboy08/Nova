import config from '../config.js';
import claudeComplete from './claude-client.js';
import logger from '../utils/logger.js';

const log = logger.child('size');

export async function enforceSize({ prData, files = [] }) {
  const lines = (prData.additions || 0) + (prData.deletions || 0);
  const tooManyFiles = files.length > config.review.maxPrFiles;
  const tooManyLines = lines > config.review.maxPrLines;
  const tooLarge = tooManyFiles || tooManyLines;

  if (!tooLarge) {
    return { tooLarge: false, suggestion: null, reason: null };
  }

  const reason = tooManyLines
    ? `This PR changes ${lines} lines (limit ${config.review.maxPrLines}).`
    : `This PR changes ${files.length} files (limit ${config.review.maxPrFiles}).`;

  let suggestion = 'Consider splitting this PR into smaller, topic-focused PRs. A common split strategy: one PR per concern (refactor, feature, tests, docs).';
  try {
    const fileList = files.map((f) => `- ${f.filename}`).join('\n').slice(0, 2000);
    const { text, stub } = await claudeComplete({
      prompt: `The following PR is too large. Suggest how to split it into 2-4 smaller PRs, grouping logically related files. Output a short bulleted plan only.\n\nFiles:\n${fileList}`,
      maxTokens: 400,
    });
    if (!stub) suggestion = text.trim();
  } catch (err) {
    log.warn(`size splitter failed: ${err.message}`);
  }

  return { tooLarge: true, reason, suggestion };
}

export default enforceSize;
