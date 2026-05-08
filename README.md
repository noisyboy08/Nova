# Nova

Nova is a production-ready GitHub pull request reviewer. It receives GitHub webhook events, analyzes the pull request diff, scores risk, checks security issues, stores review history, and exposes a dashboard at `/dashboard`.

The project is designed to run well on Vercel:

- `api/index.js` runs the Express backend as a Vercel Serverless Function.
- `public/dashboard` is the built React dashboard served as static files.
- Upstash Redis is used for persistent production storage.
- Vercel Cron can run background learning jobs.
- GitHub can connect through either a GitHub App or a fine-grained personal access token.

## What Nova Does

- Reviews GitHub pull requests from webhook events.
- Verifies webhook signatures with `GITHUB_WEBHOOK_SECRET`.
- Reads PR files and diffs through the GitHub API.
- Runs rule-based analyzers for secrets, risky changes, dependency issues, PR size, missing tests, architecture risk, OWASP categories, licenses, and sensitive data.
- Adds a verdict, risk score, markdown review, labels, optional assignees, and optional notifications.
- Stores review history, repository patterns, leaderboard data, and installation metadata.
- Shows operational metrics in the dashboard.
- Supports optional Claude analysis through `ANTHROPIC_API_KEY`.

## Architecture

```text
GitHub PR event
  -> /github-webhook
  -> Express app in api/index.js
  -> webhook verifier
  -> GitHub client
  -> review pipeline
  -> analyzers
  -> formatter
  -> GitHub comments/labels
  -> Upstash Redis or local lowdb
  -> /dashboard API views
```

## Repository Layout

```text
api/index.js                  Vercel serverless entry
src/app.js                    Express app factory
src/index.js                  Local/long-running server entry
src/api.js                    Dashboard and manual-review API routes
src/webhook/                  GitHub webhook verification and routing
src/github/                   GitHub REST client, PAT mode, GitHub App auth
src/pipeline.js               Review orchestration
src/analyzer/                 Review analyzers
src/formatter/                Markdown comments, cards, risk display
src/storage/                  Upstash Redis or local lowdb storage
src/learning/                 Patterns, leaderboard, review history
dashboard/                    React + Vite dashboard source
public/dashboard/             Built dashboard served in production
docs/                         Supporting deployment and feature docs
tests/                        Node test suite
vercel.json                   Vercel build, rewrites, function, cron config
.env.example                  Safe environment template
```

## Production Deployment on Vercel

### 1. Create External Services

Create an Upstash Redis database:

1. Go to `https://console.upstash.com`.
2. Create a Redis database in the region closest to your users.
3. Copy:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

Vercel Serverless Functions do not keep durable local files, so Upstash is required for real production use.

### 2. Import the Repo to Vercel

1. Push this repository to GitHub.
2. Open `https://vercel.com/new`.
3. Import the repository.
4. Use framework preset `Other`.
5. Keep build settings from `vercel.json`.

Current Vercel build behavior:

```json
{
  "installCommand": "npm install --include=dev",
  "buildCommand": "npm --prefix dashboard install && npm --prefix dashboard run build"
}
```

The landing page is served from `landing.html`; the Vercel build intentionally builds the production dashboard only. The separate `landingpage-codespaces-` Next app is not required for Vercel production.

### 3. Set Vercel Environment Variables

Required for all production deployments:

```bash
NODE_ENV=production
PUBLIC_URL=https://your-project.vercel.app
GITHUB_WEBHOOK_SECRET=replace-with-random-secret
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
CRON_SECRET=replace-with-random-secret
```

Generate strong secrets locally:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Choose one GitHub auth mode.

GitHub App mode, recommended:

```bash
GITHUB_APP_ID=
GITHUB_APP_CLIENT_ID=
GITHUB_APP_CLIENT_SECRET=
GITHUB_APP_PRIVATE_KEY=
GITHUB_APP_SLUG=
```

Notes:

- `GITHUB_APP_PRIVATE_KEY` should contain the PEM value. In Vercel, paste it with escaped newlines or use the multiline secret editor if available.
- `GITHUB_APP_SLUG` powers the `/install` redirect.
- GitHub App mode is best for real users because they can install Nova on selected repositories without sharing personal tokens.

PAT mode, useful for a single owner account:

```bash
GITHUB_TOKEN=
```

Use a fine-grained GitHub token with repository access and these practical permissions:

- Contents: read
- Pull requests: read/write
- Issues: read/write, if you want PR comments and labels
- Metadata: read

Optional AI mode:

```bash
FEATURE_AI=false
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-opus-4-5
```

Optional notifications:

```bash
FEATURE_SLACK=false
SLACK_WEBHOOK_URL=
FEATURE_DISCORD=false
DISCORD_WEBHOOK_URL=
FEATURE_TELEGRAM=false
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

### 4. Deploy

Click Deploy in Vercel.

After deployment, verify:

```bash
curl https://your-project.vercel.app/health
```

Expected:

```json
{
  "status": "ok",
  "storage": "upstash",
  "auth": {
    "githubApp": true,
    "pat": false
  }
}
```

Dashboard:

```text
https://your-project.vercel.app/dashboard
```

Install redirect:

```text
https://your-project.vercel.app/install
```

## GitHub App Setup

Use this path for a product that real users can install.

1. Open GitHub Developer Settings.
2. Create a new GitHub App.
3. Set:
   - Homepage URL: `https://your-project.vercel.app`
   - Webhook URL: `https://your-project.vercel.app/github-webhook`
   - Webhook secret: same value as `GITHUB_WEBHOOK_SECRET`
   - Setup URL: `https://your-project.vercel.app/setup`
4. Subscribe to pull request events.
5. Grant permissions:
   - Contents: read
   - Pull requests: read/write
   - Issues: read/write
   - Metadata: read
6. Generate a private key.
7. Add the App ID, Client ID, Client Secret, private key, and slug to Vercel.
8. Redeploy so the function receives the new env vars.
9. Visit `/install` and install the app on a repository.
10. Open a pull request to verify Nova comments.

## Local Development

Install dependencies:

```bash
npm install
npm --prefix dashboard install
```

Create local env:

```bash
copy .env.example .env
```

Start backend:

```bash
npm run dev
```

Start dashboard:

```bash
npm run dashboard
```

Local URLs:

```text
Backend:   http://localhost:3000
Health:    http://localhost:3000/health
Dashboard: http://localhost:5173/dashboard
```

For webhook testing, expose the backend with a tunnel and add the public URL to a GitHub repository webhook:

```bash
npm run tunnel
```

Webhook payload URL:

```text
https://your-tunnel-url/github-webhook
```

## Commands

```bash
npm start                    Start production-style backend locally
npm run dev                  Start backend with nodemon
npm run dashboard            Start Vite dashboard dev server
npm run dashboard:build      Build dashboard into public/dashboard
npm test                     Run Node unit tests
npm run verify               Run CI verification checks
npm run health-gate          Validate production readiness basics
npm run prod:check           Run health gate and verification
npm run seed                 Seed local demo data
npm run wizard               Interactive local setup
```

## API Routes

Public/runtime:

```text
GET  /                         Landing page
GET  /health                   Health and auth/storage status
GET  /install                  Redirect to GitHub App install page
GET  /setup                    GitHub App setup callback page
POST /github-webhook           GitHub webhook receiver
GET  /dashboard                Dashboard static app
```

Dashboard API:

```text
GET  /api/stats
GET  /api/reviews?limit=100
GET  /api/reviews/:owner/:repo
GET  /api/reviews/author/:author
GET  /api/leaderboard
GET  /api/security
GET  /api/patterns/:author
GET  /api/settings
POST /api/settings
POST /api/test-webhook
GET  /api/installations
GET  /api/app
POST /api/review
```

Cron:

```text
GET  /internal/cron/pattern-sweep
POST /internal/cron/pattern-sweep
```

Vercel Cron sends a GET request and automatically includes `Authorization: Bearer $CRON_SECRET` when `CRON_SECRET` is configured in the project. Nova validates that header.

## Dashboard

The dashboard is built with React, Vite, Tailwind, Recharts, and Framer Motion.

It includes:

- Overview metrics.
- Review activity chart.
- Verdict distribution.
- OWASP/security chart.
- Recent reviews table.
- Active repository panel.
- Security alert panel.
- Settings and GitHub App status.
- Responsive layout for desktop, tablet, and mobile.
- Graceful fallback data when the API is unavailable, so the product surface does not blank out during previews.

Production dashboard build output lives in `public/dashboard`.

## Storage

Nova uses `src/storage/index.js`.

Production on Vercel:

```bash
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Local development:

```text
data/
```

If Upstash env vars exist, Nova uses Redis. Otherwise it uses lowdb JSON files.

## Security Model

- Webhook payloads are verified with HMAC SHA-256.
- GitHub App private keys and PATs must stay in Vercel env vars.
- `.env`, keys, logs, and local data are ignored by git.
- Secrets are redacted by the logger.
- Cron endpoints require `CRON_SECRET`.
- CORS allows configured origins and local dev defaults.
- Security scanning runs in GitHub Actions.
- CI blocks obvious production console calls and missing env documentation.

## Production Checklist

Before real users use it:

- Vercel production deploy is green.
- `PUBLIC_URL` points to the production Vercel URL.
- `GITHUB_WEBHOOK_SECRET` in GitHub equals the Vercel env value.
- Upstash REST URL and token are set.
- `CRON_SECRET` is set.
- GitHub App permissions are correct.
- `/health` returns `status: ok`.
- `/health` returns `storage: upstash`.
- `/dashboard` loads.
- A test PR triggers a Nova review.
- GitHub Actions CI is green.
- Vercel function logs show no repeated auth/storage errors.

## Troubleshooting

`/health` says `storage: lowdb` on Vercel:

- Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- Redeploy after adding env vars.

Webhook returns 401:

- Confirm GitHub webhook secret matches `GITHUB_WEBHOOK_SECRET`.
- Confirm content type is `application/json`.
- Confirm GitHub sends the `pull_request` event.

Nova cannot comment on PRs:

- In GitHub App mode, check Pull requests and Issues permissions.
- In PAT mode, check token repo access and write permissions.
- Confirm the app/token has access to that repository.

`/install` returns configuration error:

- Set `GITHUB_APP_SLUG`.
- Redeploy.

Dashboard loads but has demo data:

- The dashboard could not reach `/api/*`, or there are no stored reviews yet.
- Check Vercel function logs.
- Open a PR to generate live data.

Vercel Cron returns 401:

- Set `CRON_SECRET` in Vercel.
- Redeploy.
- Vercel sends it as `Authorization: Bearer <secret>`.

Next landing build hangs locally:

- The production Vercel deployment does not need the separate `landingpage-codespaces-` app.
- The deployed landing page is `landing.html`.
- Use the dashboard build for Vercel production.

## Verification

Run before pushing:

```bash
npm run verify
npm test
npm --prefix dashboard run build
npm run health-gate
```

The GitHub Actions workflow runs verification, tests, security scanning, dashboard build, and Docker build stages.

## Vercel Notes

Vercel Cron invokes GET requests for configured paths and recommends securing them with `CRON_SECRET` sent in the Authorization header. See:

- https://vercel.com/docs/cron-jobs/
- https://vercel.com/docs/cron-jobs/manage-cron-jobs

## License

MIT
