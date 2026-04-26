#!/usr/bin/env node
/**
 * Zero-config Cloudflare tunnel for local dev.
 *
 *   npm run tunnel
 *
 * Downloads cloudflared on first run (one-time ~30MB) then exposes
 * http://localhost:PORT to a public https URL. No signup required.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import https from 'node:https';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const TOOLS = path.join(ROOT, 'tools');

const PORT = process.env.PORT || 3000;

function platformAsset() {
  const plat = process.platform;
  const arch = process.arch;
  if (plat === 'win32') return { file: 'cloudflared.exe', url: 'cloudflared-windows-amd64.exe' };
  if (plat === 'darwin')
    return {
      file: 'cloudflared',
      url: arch === 'arm64' ? 'cloudflared-darwin-arm64.tgz' : 'cloudflared-darwin-amd64.tgz',
      tgz: true,
    };
  return {
    file: 'cloudflared',
    url: arch === 'arm64' ? 'cloudflared-linux-arm64' : 'cloudflared-linux-amd64',
  };
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return download(res.headers.location, dest).then(resolve, reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`download ${url} → ${res.statusCode}`));
      }
      const out = fs.createWriteStream(dest);
      res.pipe(out);
      out.on('finish', () => out.close(resolve));
      out.on('error', reject);
    });
    req.on('error', reject);
  });
}

async function ensureBinary() {
  const { file, url, tgz } = platformAsset();
  fs.mkdirSync(TOOLS, { recursive: true });
  const binPath = path.join(TOOLS, file);
  if (fs.existsSync(binPath)) return binPath;
  if (tgz) {
    // macOS releases are shipped as tarball. Fall back to Homebrew if available.
    console.error(
      'macOS binary distributed as .tgz. Please run: brew install cloudflared  (or install manually)',
    );
    process.exit(1);
  }
  const full = `https://github.com/cloudflare/cloudflared/releases/latest/download/${url}`;
  process.stdout.write(`Downloading cloudflared from ${full} ...\n`);
  await download(full, binPath);
  if (process.platform !== 'win32') {
    fs.chmodSync(binPath, 0o755);
  }
  return binPath;
}

(async function main() {
  try {
    const bin = await ensureBinary();
    const args = ['tunnel', '--no-autoupdate', '--url', `http://localhost:${PORT}`];
    const child = spawn(bin, args, { stdio: 'inherit' });
    child.on('exit', (code) => process.exit(code ?? 0));
    process.on('SIGINT', () => child.kill('SIGINT'));
  } catch (err) {
    console.error('tunnel failed:', err?.message || err);
    process.exit(1);
  }
})();
