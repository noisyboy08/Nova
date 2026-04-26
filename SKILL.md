# Skill: ClawReview - GitHub PR Reviewer

## Meta
- name: clawreview
- version: 1.0.0
- author: OpenClaw Community
- description: Autonomously reviews every Pull Request opened on a GitHub repo using Claude and 20 advanced analyzers, posts a structured review, scores risk, auto-assigns reviewers, detects secrets, generates missing tests and ships a premium animated dashboard.

## Purpose
When a Pull Request is opened, updated or reopened on a monitored GitHub repository, this skill:
1. Verifies the GitHub webhook signature
2. Fetches the raw diff and file list
3. Runs twenty analyzers in parallel (bugs, security, OWASP, secrets, dependencies, risk, architecture, tests, etc.)
4. Merges the results into a single structured review
5. Applies a personality filter (strict / mentor / fast / senior)
6. Posts a GitHub Review with a verdict, risk meter, inline fix suggestions and a suggested-tests section
7. Auto-assigns reviewers from `git blame`
8. Notifies Slack / Telegram / Discord
9. Updates the leaderboard, learns author patterns and generates changelog entries on merge

## Triggers
- Webhook event: `pull_request`
- Actions: `opened`, `synchronize`, `reopened`, `closed` (for changelog)

## Required Environment Variables
- `GITHUB_TOKEN` - Personal access token with `repo` scope
- `GITHUB_WEBHOOK_SECRET` - Random string that matches the GitHub webhook secret
- `ANTHROPIC_API_KEY` - Claude API key
- `PORT` - Port for the webhook/API server (default 3000)
- `REVIEW_PERSONALITY` - One of `strict | mentor | fast | senior`
- All feature flags `FEATURE_*` default to `true` if unset

## Tools This Skill Uses
- Express webhook server with HMAC-SHA256 signature verification
- GitHub REST API v3 (diff, files, reviews, commits, requested_reviewers, labels)
- Anthropic Claude (`claude-opus-4-5`) via `@anthropic-ai/sdk`
- OSV.dev CVE database
- npm registry for license metadata
- Jira / Linear REST APIs (optional)
- Slack / Telegram / Discord webhooks
- lowdb for zero-setup JSON persistence

## Behavior Instructions for the Agent

### Step 1 - Receive Event
Listen on `POST /github-webhook`. Verify the `X-Hub-Signature-256` header using `GITHUB_WEBHOOK_SECRET` and a constant-time comparison. Reject any request that fails verification. Respond to GitHub within 2 seconds (`202 Accepted`) and continue processing in the background - GitHub's 10-second timeout must never fire.

### Step 2 - Fetch Context (parallel)
- Fetch the raw diff (`Accept: application/vnd.github.v3.diff`)
- Fetch the list of changed files
- Fetch the last 5 commits touching each changed file (for context history and auto-assign)

### Step 3 - Analyze (parallel via `Promise.allSettled`)
Run every enabled analyzer concurrently:
`bugs`, `security`, `style`, `tests`, `risk-score`, `architecture`, `secret-scanner`, `dependency-scanner`, `license-checker`, `owasp-checker`, `sensitive-data`, `size-enforcer`, `context-history`, `fix-suggester`, `test-generator`.

Analyzers that require Claude share a single orchestrated prompt where possible to keep latency and token spend low. Pure regex/API analyzers (secrets, deps, licenses, sensitive data, size, risk) run synchronously in <50ms.

### Step 4 - Compose Review
Merge all analyzer outputs. Apply the configured personality's `postProcessing` function to the text. Compute the final verdict:
- If any secret is detected -> `NEEDS_CHANGES` (locked, not downgradable)
- If any critical OWASP failure or high CVE -> `NEEDS_CHANGES`
- If risk score >= 76 -> at most `FYI_ONLY`, at worst `NEEDS_CHANGES`
- Otherwise use Claude's verdict

### Step 5 - Act (parallel)
- `reviews.js` posts the GitHub review with the correct event (`APPROVE | REQUEST_CHANGES | COMMENT`)
- `labels.js` sets the risk label (`risk:low | risk:medium | risk:high | risk:critical`)
- `assignees.js` requests 2 suggested reviewers
- `slack.js`, `telegram.js`, `discord.js` fan out notifications
- `history-tracker.js` persists the review
- `leaderboard.js` updates author metrics
- `changelog.js` queues a changelog entry if the PR was merged

## Error Handling
- All external HTTP calls use `utils/retry.js` (3 tries, exponential backoff: 500ms, 1500ms, 4500ms)
- If an analyzer throws, its section in the final comment becomes "_Analyzer unavailable._" but the review still posts
- If every analyzer fails, the agent posts "Automated review unavailable, please review manually" and DMs the owner
- Signature failures, missing env vars and rate-limit responses are all logged through `utils/logger.js`

## Security Rules
- Webhook signature is verified on every request using `crypto.timingSafeEqual`
- Full diffs are never logged in production (`NODE_ENV=production` suppresses diff logging)
- The GitHub token is read once at boot and never echoed
- Secrets detected in diffs are redacted in all logs

## Skill Composability
After this skill runs, the following skills can chain off it via the event bus:
- `slack-notifier-skill`
- `jira-linker-skill`
- `test-runner-skill`
- `deploy-preview-skill`

## Output Format
See `src/formatter/comment-builder.js`. Every review comment contains:
- Header with PR title, author, change stats
- Risk meter (ASCII bar + numeric score + level)
- Summary (2-3 sentences)
- Bugs / Security / Style / Tests sections
- OWASP Top 10 pass/fail table
- Inline fix suggestions (GitHub `suggestion` code blocks)
- Generated tests (collapsible `<details>`)
- Verdict with emoji
- Praise (if APPROVED)
- Footer linking back to the dashboard
