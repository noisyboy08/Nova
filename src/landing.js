function shell({ title, eyebrow, body, status = 'success', actions = '', stats = '' }) {
  const accent = status === 'success'
    ? 'linear-gradient(135deg,#2dd4bf,#6366f1)'
    : 'linear-gradient(135deg,#f59e0b,#ef4444)';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 28px;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: #f8fafc;
    background:
      radial-gradient(circle at 18% 18%, rgba(45,212,191,0.16), transparent 30%),
      radial-gradient(circle at 82% 14%, rgba(99,102,241,0.18), transparent 34%),
      #070a10;
  }
  .card {
    width: min(760px, 100%);
    border-radius: 10px;
    padding: clamp(26px, 6vw, 46px);
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(17,23,34,0.88);
    box-shadow: 0 32px 90px rgba(0,0,0,0.48);
  }
  .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 28px; }
  .mark {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    display: grid;
    place-items: center;
    background: ${accent};
    font-weight: 900;
  }
  .brand span { font-size: 22px; font-weight: 850; letter-spacing: -0.04em; }
  .eyebrow {
    display: inline-flex;
    border: 1px solid rgba(45,212,191,0.28);
    background: rgba(45,212,191,0.08);
    color: #a7f3d0;
    border-radius: 999px;
    padding: 7px 11px;
    font-size: 13px;
    font-weight: 750;
    margin-bottom: 18px;
  }
  h1 { margin: 0 0 12px; font-size: clamp(34px, 6vw, 58px); line-height: 0.98; letter-spacing: -0.06em; }
  p { margin: 0; color: #a4b1c7; line-height: 1.7; font-size: 16px; }
  .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
  .btn {
    min-height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    padding: 0 16px;
    font-weight: 750;
    text-decoration: none;
    border: 1px solid rgba(255,255,255,0.12);
    color: #f8fafc;
  }
  .btn.primary { background: #f8fafc; color: #07111f; border-color: transparent; }
  .btn.accent { background: ${accent}; border-color: transparent; }
  .stats { margin: 26px 0 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .stat { border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 14px; background: rgba(255,255,255,0.04); }
  .n { font-size: 26px; font-weight: 900; }
  .k { font-size: 11px; color: #94a3b8; text-transform: uppercase; margin-top: 3px; }
  code { color: #a7f3d0; }
  @media (max-width: 640px) {
    .stats { grid-template-columns: 1fr; }
    .btn { width: 100%; }
  }
</style>
</head>
<body>
  <main class="card">
    <div class="brand"><div class="mark">N</div><span>Nova</span></div>
    <div class="eyebrow">${eyebrow}</div>
    <h1>${title}</h1>
    <p>${body}</p>
    ${stats}
    <div class="actions">${actions}</div>
  </main>
</body>
</html>`;
}

export function renderSetupPage({ installationId, setupAction, stats }) {
  const action = setupAction || 'install';
  const success = action === 'install' || action === 'update';
  const statsMarkup = `
    <div class="stats">
      <div class="stat"><div class="n">${stats.installations}</div><div class="k">Installations</div></div>
      <div class="stat"><div class="n">${stats.repos}</div><div class="k">Repos</div></div>
      <div class="stat"><div class="n">24/7</div><div class="k">Webhook Ready</div></div>
    </div>
    ${installationId ? `<p style="margin-top:12px;font-size:13px;">Installation #${installationId}</p>` : ''}
  `;

  return shell({
    title: success ? 'Nova is connected.' : 'Nova setup changed.',
    eyebrow: 'GitHub App setup',
    status: success ? 'success' : 'warning',
    body: success
      ? 'Your GitHub App installation is recorded. Open a pull request in a connected repository and Nova will review it automatically.'
      : 'The GitHub App setup event was received. You can check connected repositories and review activity from the dashboard.',
    stats: statsMarkup,
    actions: '<a class="btn primary" href="/dashboard">Open Dashboard</a><a class="btn" href="/">Back to Home</a>',
  });
}

export function renderInstallNotConfiguredPage({ slug }) {
  const configuredSlug = slug ? `<code>${slug}</code>` : '<code>not set</code>';
  return shell({
    title: 'Connect your GitHub App.',
    eyebrow: 'Install setup required',
    status: 'warning',
    body: `Nova will not send you to a broken GitHub page. Your current <code>GITHUB_APP_SLUG</code> is ${configuredSlug}. Set it to the slug of the GitHub App you created for this deployment, then redeploy. For PAT-only deployments, use the dashboard and repository webhook setup instead.`,
    actions: '<a class="btn primary" href="/dashboard">Open Dashboard</a><a class="btn accent" href="/setup">Setup Guide</a><a class="btn" href="/">Back to Home</a>',
  });
}

export function renderSigninPage({ appEnabled, installUrl }) {
  return shell({
    title: appEnabled ? 'Sign in by installing Nova.' : 'Finish setup to sign in.',
    eyebrow: 'GitHub authentication',
    status: appEnabled ? 'success' : 'warning',
    body: appEnabled
      ? 'Nova uses GitHub App installation as the real sign-in and connection flow. Install the app on your repositories, then return to the dashboard.'
      : 'Sign in is not a fake form. Configure your GitHub App environment variables first, or use PAT mode with a repository webhook.',
    actions: appEnabled
      ? `<a class="btn primary" href="${installUrl}">Install GitHub App</a><a class="btn" href="/dashboard">Open Dashboard</a>`
      : '<a class="btn primary" href="/setup">Setup Guide</a><a class="btn" href="/dashboard">Open Dashboard</a>',
  });
}

export default { renderSetupPage, renderInstallNotConfiguredPage, renderSigninPage };
