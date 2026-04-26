# Install Nova as a GitHub App

A **GitHub App** is the professional way to ship Nova — anyone can click "Install" on your app page, pick which repos it can see, and Nova starts reviewing PRs immediately. No PATs, no manual webhooks, no `.env` juggling on their side.

This guide takes ~5 minutes.

---

## 0. Prerequisites

You need Nova deployed somewhere publicly reachable:

- **Render / Railway / Fly / Heroku** — one-click buttons in the [README](../README.md)
- **Self-hosted with tunnel** — `npm run tunnel` for local dev
- **Dedicated server** — anything that responds to `https://YOUR-HOST/github-webhook`

Let's call your public URL `https://your-app.example.com` from here on.

---

## 1. Create the GitHub App

Go to **[github.com/settings/apps/new](https://github.com/settings/apps/new)** (or for an organization: `github.com/organizations/<org>/settings/apps/new`).

Fill in the form:

| Field | Value |
|---|---|
| **GitHub App name** | `Nova` *(must be globally unique — try `Nova <yourhandle>`)* |
| **Homepage URL** | `https://your-app.example.com` |
| **Callback URL** | *(leave blank unless you want user-to-server OAuth)* |
| **Setup URL** *(optional)* | `https://your-app.example.com/setup` |
| ✅ **Redirect on update** | Checked |
| **Webhook URL** | `https://your-app.example.com/github-webhook` |
| **Webhook secret** | *Paste any strong random string — save it for `GITHUB_WEBHOOK_SECRET`* |

### Permissions

Under **Repository permissions** set:

| Permission | Access |
|---|---|
| Contents | Read-only |
| Issues | Read and write |
| Metadata | Read-only *(automatic)* |
| Pull requests | Read and write |
| Checks | Read and write *(enables PR check runs)* |

Under **Subscribe to events**, check:

- ✅ Pull request
- ✅ Pull request review *(optional — lets you react to human reviews)*
- ✅ Push *(optional — used by changelog)*
- ✅ Installation target *(auto)*

Under **Where can this GitHub App be installed?** pick:

- **Any account** — anyone in the world can install (recommended)
- **Only on this account** — private use only

Click **Create GitHub App**.

---

## 2. Capture the credentials

After creation, you land on the app settings page. Note:

- **App ID** — a number at the top
- **Client ID** — e.g. `Iv1.abc123...`
- **Slug** — the URL-safe name, visible in the URL (`github.com/settings/apps/<slug>`)

Click **Generate a private key** at the bottom. A `.pem` file downloads — **this is your app's signing key, protect it**.

Optionally upload an icon (there's a nice one at `docs/screenshots/claw-icon.png` in this repo).

---

## 3. Configure Nova

Set these environment variables on your deployment:

```bash
GITHUB_APP_ID=123456
GITHUB_APP_CLIENT_ID=Iv1.abc123...
GITHUB_APP_SLUG=nova-yourhandle
GITHUB_WEBHOOK_SECRET=<the secret you pasted in step 1>

# Pick ONE of these two:
GITHUB_APP_PRIVATE_KEY_PATH=./keys/nova.private-key.pem
# or paste the whole PEM contents (with literal \n between lines) into:
GITHUB_APP_PRIVATE_KEY=-----BEGIN RSA PRIVATE KEY-----\nMIIE...\n-----END RSA PRIVATE KEY-----

PUBLIC_URL=https://your-app.example.com
```

**Remove `GITHUB_TOKEN`** — the App auth takes over. (Leaving it set is fine; the App is preferred when both are present.)

Restart the server. You should see:

```
[server] Auth mode: GitHub App
```

---

## 4. Test the install flow

Visit `https://github.com/apps/<your-slug>` → click **Install** → pick a test repo → **Install & Authorize**.

Two things happen:

1. GitHub fires an `installation.created` webhook at your `/github-webhook`
2. If you set the **Setup URL** in step 1, GitHub redirects the user to `https://your-app.example.com/setup?installation_id=…` showing the built-in success page

Check your logs — you should see:

```
[webhook] installation event received
[installations] installation 12345678 (noisyboy08) - 1 repos
```

Now open a PR on the repo you just installed to. Within ~5 seconds, Nova posts a full review. 🎉

---

## 5. Share your bot

Your install URL is:

```
https://github.com/apps/<your-slug>/installations/new
```

Or share `https://your-app.example.com/install` — Nova redirects to the above automatically (handy for marketing pages).

---

## Troubleshooting

**"401 Unauthorized" on webhooks**
The secret in your GitHub App settings must exactly match `GITHUB_WEBHOOK_SECRET` in your deployment. Copy-paste, don't type.

**"installation token ... → 404"**
The App lost access to the installation. Tell the user to re-install from `github.com/settings/installations`.

**"403 Resource not accessible by integration"**
Your App is missing a permission. Edit the app → **Permissions & events** → enable what's needed. After changing permissions, GitHub sends an email to all installers asking them to accept the new permissions — they need to click through.

**Multiple ClawReview instances running**
Each deployment (local dev + Render + etc.) creates its own installations. Use different apps (`ClawReview Dev`, `ClawReview Prod`) or one app with matching `PUBLIC_URL`.

---

## Advanced — OAuth for dashboard login

If you want users to log into the Nova dashboard with their GitHub identity (not just manage their own installations), set:

```bash
GITHUB_APP_CLIENT_ID=Iv1...
GITHUB_APP_CLIENT_SECRET=<regenerated in app settings>
```

And set the **Callback URL** in your app to `https://your-app.example.com/auth/callback`. Nova exchanges the OAuth code for a user-to-server token and scopes the dashboard to only that user's installations.

*This is optional — the default dashboard is read-only and public.*

---

Next: [docs/security.md](security.md) — how Nova handles secrets, signatures, and tenant isolation.
