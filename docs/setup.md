# Setup Guide

## 1. Clone and install

```bash
git clone https://github.com/yourusername/nova
cd nova
npm run setup
```

`npm run setup` installs dependencies for both the backend and the dashboard.

## 2. Configure environment

```bash
cp .env.example .env
```

Minimum required values:

- `GITHUB_TOKEN` - a Personal Access Token with `repo` scope. Create one at https://github.com/settings/tokens
- `GITHUB_WEBHOOK_SECRET` - any random string. Paste the same value into the GitHub webhook secret field in step 4.
- `ANTHROPIC_API_KEY` - from https://console.anthropic.com

Every feature flag (`FEATURE_*`) defaults to `true`. Turn off anything you don't need.

## 3. Seed demo data (optional but recommended)

```bash
npm run seed
```

This populates `data/` with 42 realistic reviews across 8 authors and 3 repos so the dashboard looks alive immediately.

## 4. Expose the webhook endpoint

In a new terminal, run ngrok (or any tunnel):

```bash
ngrok http 3000
```

Copy the `https://<hash>.ngrok.app` URL.

## 5. Configure the GitHub webhook

On the repository you want to monitor:

1. **Settings -> Webhooks -> Add webhook**
2. **Payload URL**: `https://<hash>.ngrok.app/github-webhook`
3. **Content type**: `application/json`
4. **Secret**: the value of `GITHUB_WEBHOOK_SECRET`
5. **Which events**: "Let me select individual events" -> **Pull requests** only
6. Active: checked

## 6. Start the services

```bash
# terminal 1 - backend
npm start

# terminal 2 - dashboard
npm run dashboard
# -> http://localhost:5173
```

## 7. Test

Open a PR on the monitored repo. Within ~5-8 seconds, Nova should:

- Post a structured review with a verdict
- Apply a `risk:*` label
- Request up to two suggested reviewers via `git blame`
- Update the leaderboard and dashboard feed
- Fire Slack/Telegram/Discord notifications if enabled

If something doesn't fire, check `/health` and look at the server logs.
