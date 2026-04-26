import fs from 'node:fs';
import path from 'node:path';
import config from '../config.js';
import logger from '../utils/logger.js';
import { truncateDiff } from '../utils/truncator.js';
import { detectLanguages, rulesFor } from '../utils/language-detector.js';
import claudeComplete from './claude-client.js';

import { extractBugsSection } from './bugs.js';
import { extractSecuritySection } from './security.js';
import { extractStyleSection } from './style.js';
import { extractTestsSection, detectMissingTests } from './tests.js';
import { computeRiskScore } from './risk-score.js';
import { analyzeArchitecture } from './architecture.js';
import { scanSecrets } from './secret-scanner.js';
import { scanDependencies } from './dependency-scanner.js';
import { checkLicenses } from './license-checker.js';
import { checkOwasp } from './owasp-checker.js';
import { scanSensitiveData } from './sensitive-data.js';
import { enforceSize } from './size-enforcer.js';
import { buildContextHistory, summarizeHistory } from './context-history.js';
import { generateTests } from './test-generator.js';
import { suggestFix } from './fix-suggester.js';

import { getPersonality } from '../personality/index.js';
import { getAuthorPatterns } from '../learning/pattern-detector.js';

const log = logger.child('analyzer');

function loadPrompt(name) {
  return fs.readFileSync(path.join(config.paths.prompts, name), 'utf-8');
}

function parseVerdict(text) {
  const m = text.match(/Verdict\s*:\s*\**\s*(APPROVED|NEEDS_CHANGES|FYI_ONLY)/i);
  return m ? m[1].toUpperCase() : 'FYI_ONLY';
}

function extractSection(text, header) {
  const re = new RegExp(`\\*\\*${header}\\*\\*\\s*([\\s\\S]*?)(?=\\n\\*\\*[A-Z_]+\\*\\*|\\n?Verdict:|$)`, 'i');
  const m = text.match(re);
  return m ? m[1].trim() : 'None identified.';
}

function buildRuleBasedReview({ prData, secrets, deps, sensitive, size, owasp, architecture, testStats }) {
  const bugs = [];
  const security = [];
  const style = [];
  const tests = [];

  if (secrets?.hasSecrets) {
    security.push(`- Detected ${secrets.secretsFound} potential secret(s) in added lines.`);
  }
  if ((deps?.cves?.length || 0) > 0) {
    security.push(`- Found ${deps.cves.length} CVE finding(s) in newly added dependencies.`);
  }
  if ((owasp?.failures?.length || 0) > 0) {
    security.push(`- OWASP check reported ${owasp.failures.length} failing category(ies).`);
  }
  if ((sensitive?.count || 0) > 0) {
    security.push(`- Sensitive data detector found ${sensitive.count} match(es) in non-test files.`);
  }
  if (size?.tooLarge) {
    bugs.push(`- PR size exceeded configured threshold (${prData.changedFiles} files, +${prData.additions}/-${prData.deletions}).`);
  }
  if (architecture?.blastRadius && architecture.blastRadius !== 'LOW') {
    bugs.push(`- Architecture blast radius is ${architecture.blastRadius}.`);
  }
  if (testStats?.hasProductionChanges && !testStats?.hasTestChanges) {
    tests.push('- Production code changed but no tests were added in this PR.');
  }
  style.push('- AI style analysis disabled in free mode; only deterministic checks were applied.');

  let verdict = 'FYI_ONLY';
  if (secrets?.hasSecrets || (owasp?.failures?.length || 0) > 0 || (deps?.cves?.length || 0) > 0) {
    verdict = 'NEEDS_CHANGES';
  } else if (bugs.length === 0 && tests.length === 0 && security.length === 0) {
    verdict = 'APPROVED';
  }

  return {
    summary:
      'Generated using free rule-based mode (FEATURE_AI=false): this review is based on deterministic scanners for secrets, dependencies, OWASP checks, risk, and test coverage.',
    bugs: bugs.length ? bugs.join('\n') : 'None identified.',
    security: security.length ? security.join('\n') : 'None identified.',
    style: style.join('\n'),
    tests: tests.length ? tests.join('\n') : 'None identified.',
    architecture: architecture?.reasoning
      ? `${architecture.reasoning}${architecture?.atRisk?.length ? ` At risk: ${architecture.atRisk.join(', ')}.` : ''}`
      : 'None identified.',
    verdict,
    raw: '',
    generatedBy: 'rule-based',
  };
}

async function runMainReview({ diff, prData, files, languages, authorPatterns, historySummary }) {
  const template = loadPrompt('review-base.md');
  const personality = getPersonality();

  const langRules = rulesFor(languages);
  const langRulesText = langRules.length
    ? `## Language-specific rules\n${langRules.map((r) => `- ${r}`).join('\n')}`
    : '';

  const authorPatternsText = authorPatterns?.length
    ? `## Notes about this author\n${authorPatterns.map((p) => `- ${p}`).join('\n')}`
    : '';

  const prompt = template
    .replace('{{PR_TITLE}}', prData.prTitle)
    .replace('{{AUTHOR}}', prData.author)
    .replace('{{BRANCH}}', prData.branch)
    .replace('{{BASE_BRANCH}}', prData.baseBranch)
    .replace('{{ADDITIONS}}', String(prData.additions))
    .replace('{{DELETIONS}}', String(prData.deletions))
    .replace('{{CHANGED_FILES}}', String(files.length || prData.changedFiles))
    .replace('{{LANGUAGES}}', languages.join(', ') || 'unknown')
    .replace('{{LANGUAGE_RULES}}', langRulesText)
    .replace('{{AUTHOR_PATTERNS}}', authorPatternsText)
    .replace('{{FILE_HISTORY}}', historySummary || '')
    .replace('{{DIFF}}', diff);

  const system = `You are performing rigorous code review for Nova. ${personality.systemPromptAddition}`;
  const { text, stub } = await claudeComplete({ prompt, maxTokens: 1800, system });
  if (stub) {
    return null;
  }

  return {
    summary: extractSection(text, 'SUMMARY'),
    bugs: extractBugsSection(text),
    security: extractSecuritySection(text),
    style: extractStyleSection(text),
    tests: extractTestsSection(text),
    architecture: extractSection(text, 'ARCHITECTURE'),
    verdict: parseVerdict(text),
    raw: text,
  };
}

async function maybePraise(review, diff) {
  if (!config.features.praise) return null;
  if (review.verdict !== 'APPROVED') return null;
  try {
    const { text, stub } = await claudeComplete({
      prompt: `Find the single most elegant or well-written snippet in this diff and write one enthusiastic sentence praising it. If nothing stands out, reply "none".\n\nDiff:\n${diff.slice(0, 6000)}`,
      maxTokens: 120,
    });
    if (stub) return null;
    const trimmed = text.trim();
    if (/^none\.?$/i.test(trimmed)) return null;
    return trimmed;
  } catch {
    return null;
  }
}

export async function analyzePR({ prData, diff, files }) {
  const { text: diffText, truncated, originalLength } = truncateDiff(diff, config.review.maxDiffChars);
  const languages = detectLanguages(files);
  const testStats = detectMissingTests(files);
  const authorPatterns = config.features.learning ? await getAuthorPatterns(prData.author) : [];

  const contextTask = config.features.contextHistory
    ? buildContextHistory({ repo: prData.repo, files }).then(summarizeHistory)
    : Promise.resolve('');

  const historySummary = await contextTask;

  const tasks = await Promise.allSettled([
    runMainReview({
      diff: diffText,
      prData,
      files,
      languages,
      authorPatterns,
      historySummary,
    }),
    config.features.secretScanner ? scanSecrets({ diff }) : Promise.resolve({ secretsFound: 0, findings: [], hasSecrets: false }),
    config.features.dependencyScanner ? scanDependencies({ diff }) : Promise.resolve({ newDependencies: 0, deps: [], cves: [] }),
    config.features.sensitiveData ? Promise.resolve(scanSensitiveData({ diff })) : Promise.resolve({ findings: [], count: 0 }),
    config.features.sizeEnforcer ? enforceSize({ prData, files }) : Promise.resolve({ tooLarge: false }),
    config.features.owasp ? checkOwasp({ diff: diffText }) : Promise.resolve({ results: [], failures: [] }),
    config.features.architecture ? analyzeArchitecture({ files }) : Promise.resolve({ blastRadius: 'LOW', reasoning: '', atRisk: [] }),
    config.features.testGenerator && testStats.hasProductionChanges && !testStats.hasTestChanges
      ? generateTests({ diff, files })
      : Promise.resolve({ generated: [] }),
  ]);

  const [review, secrets, deps, sensitive, size, owasp, architecture, tests] = tasks.map((t) =>
    t.status === 'fulfilled' ? t.value : null,
  );

  const safeReview = review || buildRuleBasedReview({
    prData,
    secrets,
    deps,
    sensitive,
    size,
    owasp,
    architecture,
    testStats,
  });

  const licenses = config.features.licenseChecker && deps?.deps?.length
    ? await checkLicenses(deps.deps).catch(() => ({ flagged: [], checked: 0 }))
    : { flagged: [], checked: 0 };

  const risk = config.features.riskScore
    ? computeRiskScore({
        prData,
        files,
        cves: deps?.cves || [],
        owaspFailures: owasp?.failures?.length || 0,
        newDependencies: deps?.newDependencies || 0,
        secretsFound: secrets?.secretsFound || 0,
        testsAdequate: !testStats.hasProductionChanges || testStats.hasTestChanges,
      })
    : { score: 0, level: 'low', label: 'LOW RISK', breakdown: [] };

  let verdict = safeReview.verdict;
  if (secrets?.hasSecrets) verdict = 'NEEDS_CHANGES';
  else if ((owasp?.failures?.length || 0) >= 1 && verdict === 'APPROVED') verdict = 'NEEDS_CHANGES';
  else if (risk.level === 'critical' && verdict === 'APPROVED') verdict = 'NEEDS_CHANGES';
  else if (risk.level === 'high' && verdict === 'APPROVED') verdict = 'FYI_ONLY';

  const praise = verdict === 'APPROVED' ? await maybePraise(safeReview, diffText) : null;

  const fixSuggestions = [];
  if (config.features.fixSuggester && safeReview.bugs && safeReview.bugs !== 'None identified.') {
    try {
      const firstBug = safeReview.bugs.split('\n').find((l) => l.trim()) || safeReview.bugs;
      const fix = await suggestFix({
        bug: firstBug,
        code: diff.slice(0, 1500),
        language: languages[0] || 'javascript',
      });
      if (fix) fixSuggestions.push({ description: firstBug, code: fix, language: languages[0] || 'javascript' });
    } catch (err) {
      log.warn(`fix suggester failed: ${err.message}`);
    }
  }

  return {
    review: safeReview,
    verdict,
    risk,
    secrets,
    deps,
    licenses,
    owasp,
    architecture,
    sensitive,
    size,
    tests,
    testStats,
    languages,
    historySummary,
    authorPatterns,
    diffMeta: { truncated, originalLength },
    praise,
    fixSuggestions,
  };
}

export default analyzePR;
