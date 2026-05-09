import riskMeter from './risk-meter.js';
import { applyPersonality } from '../personality/index.js';

const VERDICT_META = {
  APPROVED: { emoji: ':white_check_mark:', label: 'APPROVED' },
  NEEDS_CHANGES: { emoji: ':warning:', label: 'NEEDS_CHANGES' },
  FYI_ONLY: { emoji: ':speech_balloon:', label: 'FYI_ONLY' },
};

function owaspTable(results = []) {
  if (!results.length) return '';
  const rows = results
    .map((r) => `| ${r.code} ${r.name} | ${r.status === 'PASS' ? 'PASS' : 'FAIL'} | ${r.reason || '-'} |`)
    .join('\n');
  return `| OWASP Category | Status | Notes |\n|---|---|---|\n${rows}`;
}

function secretsBlock(secrets) {
  if (!secrets?.findings?.length) return '';
  const rows = secrets.findings.map((f) => `- **${f.type}** (${f.source}): \`${f.match}\``).join('\n');
  return `> **SECRETS DETECTED** - this PR is automatically marked **NEEDS_CHANGES**.\n${rows}`;
}

function depsBlock(deps, licenses) {
  const parts = [];
  if (deps?.cves?.length) {
    parts.push('**Vulnerable dependencies:**');
    for (const cve of deps.cves.slice(0, 10)) {
      parts.push(`- \`${cve.package}@${cve.version}\` - ${cve.id} (${cve.severity}): ${cve.summary}`);
    }
  }
  if (licenses?.flagged?.length) {
    parts.push('**Flagged licenses:**');
    for (const license of licenses.flagged) {
      parts.push(`- \`${license.name}\` uses **${license.license}** - may be incompatible with commercial projects.`);
    }
  }
  return parts.join('\n');
}

function sensitiveBlock(sensitive) {
  if (!sensitive?.count) return '';
  const rows = sensitive.findings
    .map((finding) => `- **${finding.type}** in \`${finding.file}\`: \`${finding.match}\``)
    .join('\n');
  return `> **Sensitive data in non-test files**\n${rows}`;
}

function sizeBlock(size) {
  if (!size?.tooLarge) return '';
  return `> **PR is too large to review safely.** ${size.reason}\n\n${size.suggestion}`;
}

function archBlock(arch) {
  if (!arch || !arch.reasoning) return '';
  return `**Blast radius:** ${arch.blastRadius} - ${arch.reasoning}` +
    (arch.atRisk?.length ? `\n**At risk:** ${arch.atRisk.join(', ')}` : '');
}

function fixesBlock(fixSuggestions = []) {
  if (!fixSuggestions.length) return '';
  return fixSuggestions
    .map(
      (fix) =>
        `<details><summary>Suggested fix: ${fix.description.slice(0, 120)}</summary>\n\n\`\`\`${fix.language}\n${fix.code}\n\`\`\`\n</details>`,
    )
    .join('\n\n');
}

function testsBlock(tests) {
  if (!tests?.generated?.length) return '';
  const blocks = tests.generated.map(
    (test) =>
      `<details><summary>Suggested tests for <code>${test.function}</code> in <code>${test.file}</code></summary>\n\n${test.code}\n\n</details>`,
  );
  return blocks.join('\n\n');
}

function riskBreakdown(risk) {
  if (!risk?.breakdown?.length) return '';
  return risk.breakdown.map((breakdown) => `- ${breakdown.label}: **+${breakdown.points}**`).join('\n');
}

export function buildComment(analysis, prData) {
  const {
    review,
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
    fixSuggestions,
    praise,
    diffMeta,
  } = analysis;
  const meta = VERDICT_META[verdict] || VERDICT_META.FYI_ONLY;

  const parts = [
    '## Nova AI Code Review',
    '',
    `**PR:** ${prData.prTitle}  `,
    `**Author:** @${prData.author}  `,
    `**Changes:** \`+${prData.additions}\` / \`-${prData.deletions}\` across ${prData.changedFiles} file(s)`,
    '',
    '### Risk Score',
    riskMeter(risk.score, risk.level),
    '',
    riskBreakdown(risk),
    '',
    '### Summary',
    review.summary,
  ];

  if (secrets?.hasSecrets) {
    parts.push('', '### Secrets', secretsBlock(secrets));
  }

  parts.push('', '### Bugs', review.bugs, '', '### Security', review.security);

  if (owasp?.results?.length) {
    parts.push('', '### OWASP Top 10', owaspTable(owasp.results));
  }

  const depsMd = depsBlock(deps, licenses);
  if (depsMd) parts.push('', '### Dependencies', depsMd);

  const sensitiveMd = sensitiveBlock(sensitive);
  if (sensitiveMd) parts.push('', '### Sensitive Data', sensitiveMd);

  parts.push('', '### Style', review.style, '', '### Tests', review.tests);

  const sizeMd = sizeBlock(size);
  if (sizeMd) parts.push('', '### PR Size', sizeMd);

  const archMd = archBlock(architecture);
  if (archMd) parts.push('', '### Architecture', archMd);

  const fixesMd = fixesBlock(fixSuggestions);
  if (fixesMd) parts.push('', '### Fix Suggestions', fixesMd);

  const testsMd = testsBlock(tests);
  if (testsMd) parts.push('', '### Generated Tests', testsMd);

  if (praise) {
    parts.push('', '### Highlight', `> ${praise}`);
  }

  parts.push('', '---', `### ${meta.emoji} Verdict: **${meta.label}**`);

  if (diffMeta?.truncated) {
    parts.push('', `_Note: diff was truncated for AI analysis (original ${diffMeta.originalLength} chars)._`);
  }

  parts.push('', '---', `_Reviewed automatically by [Nova](https://github.com/noisyboy08/Nova) - ${new Date().toISOString().slice(0, 19)}Z_`);

  const raw = parts.filter((part) => part !== undefined).join('\n');
  return applyPersonality(raw);
}

export default buildComment;
