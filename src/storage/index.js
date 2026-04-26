/**
 * Pluggable storage layer for Nova.
 *
 * - In serverless environments (Vercel, AWS Lambda), set UPSTASH_REDIS_REST_URL
 *   and UPSTASH_REDIS_REST_TOKEN → we store everything as JSON values in
 *   Upstash Redis (free tier: 500k commands/month, zero setup).
 *
 * - Anywhere else (Render, Railway, Fly, Docker, bare-metal): we fall back to
 *   lowdb writing to data/*.json. Same semantics, same API, works offline.
 *
 * Every caller gets an object that looks identical to lowdb's:
 *     { data, read(), write() }
 * so the rest of the codebase didn't need a single change.
 */
import path from 'node:path';
import fs from 'node:fs';
import config from '../config.js';
import logger from '../utils/logger.js';

const log = logger.child('storage');

function hasUpstash() {
  return !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

class RedisDb {
  constructor(key, defaultData) {
    this.key = `nova:${key}`;
    this.defaultData = defaultData;
    this.data = JSON.parse(JSON.stringify(defaultData));
    this._loaded = false;
  }

  async _call(command) {
    const url = `${process.env.UPSTASH_REDIS_REST_URL}/${command.map(encodeURIComponent).join('/')}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`upstash ${command[0]} ${res.status}: ${body.slice(0, 160)}`);
    }
    const json = await res.json();
    return json.result;
  }

  async read() {
    const raw = await this._call(['get', this.key]);
    if (raw === null || raw === undefined) {
      this.data = JSON.parse(JSON.stringify(this.defaultData));
    } else {
      try {
        this.data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch {
        log.warn(`corrupted value at ${this.key}, resetting`);
        this.data = JSON.parse(JSON.stringify(this.defaultData));
      }
    }
    this._loaded = true;
    return this.data;
  }

  async write() {
    const serialized = JSON.stringify(this.data);
    const url = `${process.env.UPSTASH_REDIS_REST_URL}/set/${encodeURIComponent(this.key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(serialized),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`upstash set ${res.status}: ${body.slice(0, 160)}`);
    }
  }
}

async function openRedis(key, defaultData) {
  const db = new RedisDb(key, defaultData);
  await db.read();
  return db;
}

async function openFile(relativePath, defaultData) {
  const { JSONFilePreset } = await import('lowdb/node');
  const dir = path.join(config.paths.data, path.dirname(relativePath));
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(config.paths.data, relativePath);
  return JSONFilePreset(file, defaultData);
}

const cache = new Map();

export async function openStore(logicalKey, defaultData) {
  if (cache.has(logicalKey)) return cache.get(logicalKey);
  const db = hasUpstash()
    ? await openRedis(logicalKey, defaultData)
    : await openFile(`${logicalKey}.json`, defaultData);
  cache.set(logicalKey, db);
  if (hasUpstash() && cache.size === 1) {
    log.info('storage backend: Upstash Redis');
  } else if (cache.size === 1) {
    log.info('storage backend: lowdb (filesystem)');
  }
  return db;
}

export function storageBackend() {
  return hasUpstash() ? 'upstash' : 'lowdb';
}

export default { openStore, storageBackend };
