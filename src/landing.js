export function renderSetupPage({ installationId, setupAction, stats }) {
  const action = setupAction || 'install';
  const success = action === 'install' || action === 'update';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>ClawReview - Installed</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />
<style>
  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 28px;
    font-family: Inter, sans-serif;
    color: #e9efff;
    background: radial-gradient(circle at 20% 20%, rgba(122,137,255,0.22), transparent 32%), #070b15;
  }
  .card {
    width: min(560px, 100%);
    border-radius: 18px;
    padding: 34px;
    text-align: center;
    border: 1px solid rgba(130,145,190,0.28);
    background: rgba(12,19,36,0.78);
    box-shadow: 0 30px 80px rgba(0,0,0,0.45);
  }
  .icon {
    width: 74px;
    height: 74px;
    border-radius: 999px;
    margin: 0 auto 18px;
    display: grid;
    place-items: center;
    font-size: 34px;
    color: white;
    background: ${success ? 'linear-gradient(135deg,#34d399,#0ea5a0)' : 'linear-gradient(135deg,#f59e0b,#d97706)'};
  }
  h1 { margin: 0 0 8px; font-size: 32px; }
  p { margin: 0; color: #99a9d2; line-height: 1.6; }
  .stats { margin: 22px 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .stat { border: 1px solid rgba(130,145,190,0.22); border-radius: 12px; padding: 12px; }
  .n { font-size: 24px; font-weight: 800; }
  .k { font-size: 11px; text-transform: uppercase; color: #8e9dc5; margin-top: 4px; }
  .btn {
    display: inline-block;
    text-decoration: none;
    margin-top: 6px;
    background: linear-gradient(135deg, #6f80ff, #a868ff);
    color: white;
    padding: 11px 16px;
    border-radius: 10px;
    font-weight: 700;
  }
  .id { margin-top: 12px; font-size: 12px; color: #8fa0cc; }
</style>
</head>
<body>
  <div class="card">
    <div class="icon">${success ? '✓' : '!'}</div>
    <h1>${success ? "You're live." : 'Setup updated.'}</h1>
    <p>ClawReview is connected. Open a pull request and your review appears in seconds.</p>
    <div class="stats">
      <div class="stat"><div class="n">${stats.installations}</div><div class="k">Installations</div></div>
      <div class="stat"><div class="n">${stats.repos}</div><div class="k">Repos</div></div>
      <div class="stat"><div class="n">24/7</div><div class="k">Uptime</div></div>
    </div>
    <a class="btn" href="/dashboard">Open Dashboard</a>
    ${installationId ? `<div class="id">Installation #${installationId}</div>` : ''}
  </div>
</body>
</html>`;
}

export default { renderSetupPage };
