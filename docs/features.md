# Features

All 20 advanced capabilities included in Nova. Every feature is a flag in `.env` and can be toggled per-deployment.

| # | Feature | Flag | Module |
|---|---|---|---|
| 1 | Auto-fix suggestions (GitHub `suggestion` blocks) | `FEATURE_FIX_SUGGESTER` | `src/analyzer/fix-suggester.js` |
| 2 | Risk score (0-100) + visual meter + label | `FEATURE_RISK_SCORE` | `src/analyzer/risk-score.js` |
| 3 | Dependency CVE scanner (OSV.dev) | `FEATURE_DEPENDENCY_SCANNER` | `src/analyzer/dependency-scanner.js` |
| 4 | PR size enforcer with split-suggestion | `FEATURE_SIZE_ENFORCER` | `src/analyzer/size-enforcer.js` |
| 5 | Context-aware history (last 5 commits per file) | `FEATURE_CONTEXT_HISTORY` | `src/analyzer/context-history.js` |
| 6 | Personality modes (strict / mentor / fast / senior) | always on | `src/personality/` |
| 7 | Multi-language rules (8 languages) | `FEATURE_MULTI_LANGUAGE` | `src/utils/language-detector.js` |
| 8 | Slack / Telegram / Discord cards | `FEATURE_SLACK/TELEGRAM/DISCORD` | `src/notifications/` |
| 9 | Review history + author pattern learning | `FEATURE_LEARNING` | `src/learning/` |
| 10 | Praise good code | `FEATURE_PRAISE` | `src/analyzer/index.js` |
| 11 | Secret scanner (regex + AI two-pass) | `FEATURE_SECRET_SCANNER` | `src/analyzer/secret-scanner.js` |
| 12 | License compliance checker (npm registry) | `FEATURE_LICENSE_CHECKER` | `src/analyzer/license-checker.js` |
| 13 | OWASP Top 10 pass/fail table | `FEATURE_OWASP` | `src/analyzer/owasp-checker.js` |
| 14 | Sensitive data detector (email/phone/SSN/CC) | `FEATURE_SENSITIVE_DATA` | `src/analyzer/sensitive-data.js` |
| 15 | Auto-assign reviewers from `git blame` | `FEATURE_AUTO_ASSIGN` | `src/github/assignees.js` |
| 16 | Jira / Linear ticket linker | `FEATURE_JIRA_LINKER` | `src/integrations/jira.js` |
| 17 | Changelog generator on merge | `FEATURE_CHANGELOG` | `src/formatter/changelog.js` |
| 18 | Team leaderboard with streaks | `FEATURE_LEADERBOARD` | `src/learning/leaderboard.js` |
| 19 | Architecture / blast-radius analysis | `FEATURE_ARCHITECTURE` | `src/analyzer/architecture.js` |
| 20 | Test generator for new functions | `FEATURE_TEST_GENERATOR` | `src/analyzer/test-generator.js` |

## Parallelism

Every Claude-powered analyzer and every outbound notification call runs through `Promise.allSettled()` in `src/analyzer/index.js` and `src/pipeline.js`. A typical PR is reviewed end-to-end in 4-8 seconds.

## Feature-flagged rollout

Start with the minimal flags:

```env
FEATURE_RISK_SCORE=true
FEATURE_SECRET_SCANNER=true
FEATURE_OWASP=true
FEATURE_LEADERBOARD=true
```

Then enable the rest incrementally as you gain confidence.
