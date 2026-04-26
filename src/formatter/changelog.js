import fs from 'node:fs/promises';
import path from 'node:path';
import config from '../config.js';
import logger from '../utils/logger.js';
import claudeComplete from '../analyzer/claude-client.js';

const log = logger.child('changelog');

const TYPES = ['feat', 'fix', 'security', 'refactor', 'perf', 'docs', 'test', 'chore'];

async function changelogLine(prData) {
  try {
    const { text, stub } = await claudeComplete({
      prompt: `Write a one-line changelog entry for this PR in the format: - {type}: {description}\nTypes: ${TYPES.join(', ')}\nTitle: ${prData.prTitle}\nBody: ${prData.prBody?.slice(0, 500) || ''}`,
      maxTokens: 120,
    });
    if (stub) return `- chore: ${prData.prTitle}`;
    const line = text.trim().split('\n').find((l) => l.startsWith('-')) || `- chore: ${prData.prTitle}`;
    return line;
  } catch {
    return `- chore: ${prData.prTitle}`;
  }
}

export async function handleMergedPR(prData) {
  if (!config.features.changelog) return;
  const line = await changelogLine(prData);
  const dir = path.join(config.paths.data, 'changelogs');
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${prData.repo.replace('/', '__')}.md`);
  let existing = '';
  try {
    existing = await fs.readFile(file, 'utf-8');
  } catch {}
  const date = new Date().toISOString().slice(0, 10);
  const entry = `${line} _(PR #${prData.prNumber} by @${prData.author}, ${date})_`;
  await fs.writeFile(file, `${entry}\n${existing}`);
  log.info(`Changelog entry written for ${prData.repo}: ${entry}`);
  return entry;
}

export default { handleMergedPR };
