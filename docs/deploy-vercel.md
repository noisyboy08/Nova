# Deploy Nova to Vercel

This guide walks you through deploying Nova to [Vercel](https://vercel.com) so that **anyone** can install your GitHub App on their repos and get autonomous PR reviews — completely free.

**Total time: ~8 minutes.**
**Monthly cost: $0** on free tiers (Vercel Hobby + Upstash Redis free tier + GitHub App).

---

## Architecture

```
  GitHub ──webhook──▶  Vercel (api/index.js serverless function)
                            │
                            ├──▶ Upstash Redis       (persistent state)
                            ├──▶ GitHub REST API     (read PR, post review)
                            └──▶ Vercel Cron         (weekly pattern sweep)
```

Because Vercel serverless functions can't keep a filesystem or a long-running process, Nova:
- stores reviews / installations / leaderboard / patterns in **Upstash Redis** (HTTP-based, free)
- runs the review pipeline **synchronously** inside the webhook function (completes in 3-8s, well under the 60s limit)
- uses **Vercel Cron** instead of `node-cron` for the weekly sweep

No code changes required — the storage layer auto-detects Upstash and falls back to lowdb if it's not configured.

---

## Step 1 — Push to GitHub (if not already)

```bash
git add .
git commit -m "Nova with Vercel support"
git push
```

---

## Step 2 — Create an Upstash Redis database (30 seconds)

1. Go to [console.upstash.com](https://console.upstash.com) → sign in with GitHub.
2. **Create Database**
   - Name: `nova`
   - Type: **Regional** (pick nearest region)
   - Free tier: **yes** (500k commands/month — way more than you'll ever use)
3. Open the database → scroll to **REST API** → copy these two values:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

Keep them — you'll paste them into Vercel in a second.

---

## Step 3 — Deploy to Vercel (60 seconds)

1. Go to [vercel.com/new](https://vercel.com/new) → sign in with GitHub.
2. **Import** your `openclaw-pr-reviewer` repo.
3. Framework preset: **Other** (Vercel auto-detects `vercel.json`).
4. Leave **Build** and **Output** settings alone (they come from `vercel.json`).
5. Expand **Environment Variables** and add:

   | Key | Value | Required |
   |---|---|---|
   | `GITHUB_WEBHOOK_SECRET` | a random string (generate one below) | ✅ |
   | `UPSTASH_REDIS_REST_URL` | from step 2 | ✅ |
   | `UPSTASH_REDIS_REST_TOKEN` | from step 2 | ✅ |
   | `CRON_SECRET` | another random string (guards the cron endpoint) | ✅ |
   | `GITHUB_TOKEN` | your fine-grained PAT with `pull_requests:write`, `contents:read` | ✅ (skip only if using GitHub App below) |
   | `ANTHROPIC_API_KEY` | *(optional)* leave blank for free rule-based mode | ❌ |
   | `FEATURE_AI` | `false` | ❌ |
   | `LOG_LEVEL` | `info` | ❌ |

   **Generate a random secret:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
   ```

6. Click **Deploy**. Vercel builds in ~90s and gives you a URL like:
   ```
   https://nova-<random>.vercel.app
   ```

7. **Verify it works:**
   ```bash
   curl https://nova-<random>.vercel.app/health
   # → {"status":"ok","storage":"upstash",...}
   ```
   If `storage` is `upstash`, you're good.

---

## Step 4a — Use with an existing repo (PAT mode)

1. In any of your repos: **Settings → Webhooks → Add webhook**
2. **Payload URL:** `https://nova-<random>.vercel.app/github-webhook`
3. **Content type:** `application/json`
4. **Secret:** the `GITHUB_WEBHOOK_SECRET` you set in Vercel
5. **Which events?** → Let me select individual events → check **Pull requests** only
6. **Active:** ✅ → **Add webhook**
7. Open a PR and watch Nova post a review within ~5 seconds.

---

## Step 4b — Make it installable by anyone (GitHub App mode — recommended)

This is the "everyone can use it" path. Follow [`install-as-github-app.md`](./install-as-github-app.md), but when it asks for your server URL, use your Vercel URL:

- **Homepage URL:** `https://nova-<random>.vercel.app`
- **Webhook URL:** `https://nova-<random>.vercel.app/github-webhook`
- **Setup URL (after install):** `https://nova-<random>.vercel.app/setup`

After creating the App, grab the **App ID**, **Client ID**, **Slug**, and the **private key (`.pem`)**.

Go back to Vercel → your project → **Settings → Environment Variables** and add:

| Key | Value |
|---|---|
| `GITHUB_APP_ID` | numeric App ID |
| `GITHUB_APP_CLIENT_ID` | `Iv1.xxxx...` |
| `GITHUB_APP_CLIENT_SECRET` | from the App's page |
| `GITHUB_APP_SLUG` | the URL slug you chose |
| `GITHUB_APP_PRIVATE_KEY` | **entire `.pem` file contents** (multi-line — paste as-is, Vercel preserves newlines) |
| `PUBLIC_URL` | `https://nova-<random>.vercel.app` |

Now remove or leave empty `GITHUB_TOKEN` — the App auth takes precedence.

**Redeploy** (Vercel → Deployments → **Redeploy latest**).

Now share this URL:
```
https://github.com/apps/<your-slug>
```
Anyone who visits it can install Nova on their own repos with two clicks. Every installation is tracked in your Upstash Redis. Every PR they open gets reviewed.

---

## Step 5 — Custom domain (optional)

Vercel → Project → **Settings → Domains** → Add `nova.yourdomain.com`. Then update:
- GitHub App webhook URL
- GitHub App homepage URL
- `PUBLIC_URL` env var

Redeploy. Done.

---

## Troubleshooting

### `/health` returns `"storage": "lowdb"` instead of `"upstash"`
Upstash env vars aren't set or redeploy hasn't picked them up. Double-check:
- Vercel → Settings → Environment Variables → both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` exist
- They're set for **Production** environment
- Redeploy from the Deployments tab

### Webhook returns 401 "invalid signature"
The `GITHUB_WEBHOOK_SECRET` in Vercel doesn't match the secret you entered when creating the webhook on GitHub. Fix either side.

### Function times out / review incomplete
Vercel Hobby has a 60-second limit (we already set `maxDuration: 60` in `vercel.json`). Reviews normally finish in 3-8s. If you see timeouts, try disabling the heaviest analyzers:
```
FEATURE_DEPENDENCY_SCANNER=false
FEATURE_LICENSE_CHECKER=false
```

### Cron doesn't fire
Vercel Cron only runs on Pro or Enterprise plans. On Hobby, skip the cron — pattern sweeps will simply not run (everything else works fine). Or manually hit the endpoint yourself:
```bash
curl -X POST "https://<your-app>.vercel.app/internal/cron/pattern-sweep?token=$CRON_SECRET"
```

### Reviews not appearing in dashboard
Dashboard reads from `/api/reviews`. Check that:
1. Your Upstash Redis actually has keys → Upstash console → **Data Browser** → search `nova:*`
2. PR reviews actually completed — look at Vercel **Function Logs**.

---

## Costs

| Service | Free tier | When you'd pay |
|---|---|---|
| Vercel Hobby | 100 GB bandwidth + 100 GB-hrs compute / month | Only if you get >10k PRs/month |
| Upstash Redis | 500k commands + 256MB storage | Only if you get >20k PRs/month |
| GitHub App | Unlimited | Never |
| OSV.dev (CVE scanner) | Unlimited | Never |

For personal + small team use: **permanently $0**.
