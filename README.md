<div align="center">

# Nova

### The autonomous GitHub PR reviewer that ships in 60 seconds.

Reviews every pull request the moment it opens — scans for secrets, CVEs, OWASP Top 10, architecture risk, test gaps, and more. Free-tier friendly. Optional Claude narrative layer.

[Install on GitHub](#-install-as-a-github-app-recommended) · [Self-host](#-self-host) · [Features](#-20-analyzers) · [Dashboard](#-dashboard)

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyourusername%2Fnova&env=GITHUB_WEBHOOK_SECRET,UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN,GITHUB_TOKEN,CRON_SECRET&envDescription=See%20docs%2Fdeploy-vercel.md&envLink=https%3A%2F%2Fgithub.com%2Fyourusername%2Fnova%2Fblob%2Fmain%2Fdocs%2Fdeploy-vercel.md)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)
[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy)
[![Run on Docker](https://img.shields.io/badge/docker-nova-2496ED?logo=docker&logoColor=white)](#-docker)

</div>

---

## Why

Every PR in your repo deserves the same rigorous, five-second, senior-engineer review. Nova gives you that — without hiring one. It reads the diff, the git history, the dependency tree, the OWASP checklist, and posts a **structured review with a risk score, inline fix suggestions, and auto-generated tests** in ~3-8 seconds flat.

| Before Nova | After Nova |
|---|---|
| Secrets leak into main | Never merged — caught in regex + semantic pass |
| Vulnerable deps slip through | Every `package.json` change cross-checked against OSV.dev |
| 800-line PRs land unreviewed | Auto-split suggestions before a human wastes hours |
| `APPROVED` rubber-stamps | Every PR gets a risk score 0-100 + colored label |
| "Tests? We'll add them later." | Nova writes the missing tests and posts them |

---

## 🚀 Quick Start (5 minutes)

There are three ways to run Nova, pick whichever fits:

### Path 1 — Install as a GitHub App (recommended)

Best for: **teams, multiple repos, zero ongoing maintenance.**
See **[docs/install-as-github-app.md](docs/install-as-github-app.md)** for the 4-step app creation (~3 minutes) or jump to [the quick version](#-install-as-a-github-app-recommended).

### Path 2 — Personal Access Token + your own webhook

Best for: **solo devs, personal repos, zero-signup setup.**

```bash
git clone https://github.com/yourusername/nova
cd nova
npm install
npm run wizard        # interactive setup, writes .env
npm start             # in one terminal
npm run tunnel        # in another — gives you a public https URL
```

Then paste the `https://…trycloudflare.com/github-webhook` URL + the secret printed by the wizard into **Settings → Webhooks** on any repo you own. Done.

### Path 3 — One-click deploy to the cloud

Best for: **always-on hosting, zero local setup.** All free tiers.

| Platform | Click | Notes |
|---|---|---|
| **Vercel** ★ | [![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fnoisyboy08%2Fopenclaw-pr-reviewer&env=GITHUB_WEBHOOK_SECRET,UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN,GITHUB_TOKEN,CRON_SECRET&envDescription=See%20docs%2Fdeploy-vercel.md&envLink=https%3A%2F%2Fgithub.com%2Fnoisyboy08%2Fopenclaw-pr-reviewer%2Fblob%2Fmain%2Fdocs%2Fdeploy-vercel.md) | serverless + Upstash Redis — [full guide](docs/deploy-vercel.md) |
| Render | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy) | persistent disk, simplest |
| Railway | [![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new) | similar to Render |
| Heroku | [![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy) | requires credit card |
| Fly.io | `flyctl launch --copy-config` | edge CDN |

After deploy, set `GITHUB_TOKEN` + `GITHUB_WEBHOOK_SECRET` in the platform's env vars, then point your GitHub webhook at `https://<your-app>/github-webhook`.

> **Note for Vercel:** you must also add [Upstash Redis](https://upstash.com) (free tier) for persistent state — serverless functions have no filesystem. The storage layer auto-detects and uses it. See [docs/deploy-vercel.md](docs/deploy-vercel.md) for the 8-minute walkthrough.

---

## ⚡ Install as a GitHub App (recommended)

One-click-to-use experience for everyone who wants to install your bot on their own repos.

**Host it once, let anyone install it.**

1. Deploy Nova anywhere (Render/Railway/Fly — see above)
2. Create a GitHub App pointing at your deployment — [step-by-step guide →](docs/install-as-github-app.md)
3. Share `https://github.com/apps/<your-app-slug>` — users click Install, pick repos, done.

No PAT. No webhook secret. No `.env` editing for end users. They just click Install.

---

## 🐳 Docker

```bash
docker build -t nova .
docker run -d -p 3000:3000 --env-file .env -v $(pwd)/data:/app/data nova
```

Or use the included compose file to run the full stack (backend + dashboard + landing) with one command:

```bash
npm run docker:prod:up                     # builds and runs backend + landing (+ dashboard served at /dashboard)
npm run docker:prod:logs                   # follow logs
npm run docker:prod:down                   # stop stack

# Optional public tunnel
docker compose --profile tunnel up -d      # full stack + public URL for backend
```

---

## 📦 Project Structure

```
openclaw-pr-reviewer/
├─ SKILL.md                     # OpenClaw skill definition
├─ Dockerfile / docker-compose.yml
├─ render.yaml / railway.toml / fly.toml / app.json
├─ scripts/
│  ├─ setup-wizard.js           # npm run wizard
│  ├─ tunnel.js                 # npm run tunnel (cloudflared)
│  ├─ seed.js                   # demo data for dashboard
│  └─ simulate-pr.js            # end-to-end dry run
├─ src/
│  ├─ config.js                 # env-driven config
│  ├─ index.js                  # Express server + landing page + /setup
│  ├─ api.js                    # /api/* dashboard endpoints
│  ├─ pipeline.js               # review orchestration
│  ├─ webhook/                  # verifier · router · dispatcher
│  ├─ github/                   # REST client + App auth + PAT fallback
│  │  └─ app-auth.js            # JWT signing + installation tokens
│  ├─ installations/            # multi-tenant registry
│  ├─ analyzer/                 # 20 analyzers (bugs · security · OWASP · …)
│  ├─ formatter/                # GitHub comment · risk meter · cards
│  ├─ personality/              # strict · mentor · fast · senior
│  ├─ learning/                 # history · patterns · leaderboard
│  ├─ notifications/            # slack · telegram · discord
│  ├─ integrations/             # jira · linear · CVE · SPDX
│  └─ utils/                    # logger · retry · truncator · language
├─ prompts/                     # 9 AI prompt templates
├─ dashboard/                   # React 18 + Vite + Tailwind + Framer Motion
│  └─ src/pages/                # Overview · Reviews · Leaderboard · Security · Settings
├─ data/                        # lowdb JSON — reviews, patterns, leaderboard, installations
├─ docs/                        # setup, features, security, personalities, GitHub App
└─ tests/                       # node --test
```

---

## 🎯 20 Analyzers

All 20 run **in parallel** on every PR. Any one can be toggled via a `FEATURE_*` env var.

**Intelligence** — Auto-fix suggestions · Risk score (0-100) · Dependency CVEs · PR size enforcer · Git history context · Multi-language awareness
**Security** — Secret scanner · License compliance · OWASP Top 10 · Sensitive data leak detection
**Team** — Smart auto-assign (git-blame) · Jira/Linear linking · Auto-changelog · Team leaderboard
**UX** — Personality modes · Slack/Telegram/Discord cards · Pattern learning per author · Praise good code
**Advanced AI** — Architecture impact analysis · Auto-generated unit tests

Full detail: [docs/features.md](docs/features.md)

---

## 📊 Dashboard

```bash
npm run dashboard         # dev server on :5173
npm run dashboard:build   # prod build served by the backend at /dashboard
```

- **Overview** — animated arc gauge, count-up stats, live review feed
- **Reviews** — full history table, filter by repo/author/verdict
- **Leaderboard** — per-dev rankings with gold/silver/bronze
- **Security** — OWASP breakdown, CVE timeline, secrets found
- **Settings** — toggle every feature, set personality, test webhook

Premium dark theme (Linear-meets-Vercel), Framer Motion animations, Recharts visualizations.

---

## 🔐 Environment

The wizard writes this for you, but here's the full list:

```bash
# Auth (pick one)
GITHUB_TOKEN=                         # Personal Access Token
GITHUB_APP_ID=                        # App ID if using GitHub App
GITHUB_APP_CLIENT_ID=
GITHUB_APP_PRIVATE_KEY=               # PEM contents (with \n) — or path below
GITHUB_APP_PRIVATE_KEY_PATH=
GITHUB_APP_SLUG=                      # for /install redirects

# Webhook signature
GITHUB_WEBHOOK_SECRET=

# Optional AI (everything works without this)
FEATURE_AI=false                      # set true + key for Claude narrative
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-opus-4-5

# Server
PORT=3000
NODE_ENV=production
PUBLIC_URL=https://your-deployment.example.com
REVIEW_PERSONALITY=senior             # strict | mentor | fast | senior

# 20 feature flags — all default on except notifications/jira
FEATURE_SECRET_SCANNER=true
FEATURE_OWASP=true
# ...see .env.example for the full list
```

---

## 🛠️ Development

```bash
npm run setup             # installs backend + dashboard + landing deps
npm run dev               # backend with nodemon on :3000
npm run dashboard         # dashboard on :5173
npm run landing:dev       # landing page on :3001
npm run dev:all           # backend + dashboard + landing in one command
npm test                  # unit tests (node --test)
npm run verify            # test + dashboard build + landing build
npm run seed              # populate fake reviews for dashboard demo
node scripts/simulate-pr.js   # dry-run the entire pipeline end-to-end
```

### Frontend wiring

- Backend root (`/`) redirects to `LANDING_URL` (default `http://localhost:3001`)
- Dashboard is served at `/dashboard` by backend when built (`npm run dashboard:build`)
- In production, set these env vars explicitly:
  - `PUBLIC_URL=https://your-backend-domain`
  - `LANDING_URL=https://your-landing-domain`
  - `CORS_ORIGINS=https://your-backend-domain,https://your-landing-domain`

---

## 🤝 Contributing

PRs welcome. Nova will review itself — meta-eat-your-own-dogfood style.

---

## 📜 License

MIT — do whatever you want with it.

Built with ❤️ · Secrets handled securely · Zero telemetry
