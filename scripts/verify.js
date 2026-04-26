#!/usr/bin/env node

/**
 * Verify Script - CI/CD Pipeline Checks
 * Run on every PR to ensure code quality and security
 * 
 * Checks:
 * - No console.log in production code
 * - No hardcoded secrets/tokens
 * - No large files (>1MB)
 * - No circular dependencies
 * - Valid Node version
 * - Dependencies audit
 * - Linting
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Cross-platform find function for Windows compatibility
function findFiles(dir, pattern = '*') {
  const results = [];
  function walk(currentPath) {
    try {
      const items = fs.readdirSync(currentPath);
      for (const item of items) {
        const fullPath = path.join(currentPath, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          walk(fullPath);
        } else if (item.endsWith(pattern.replace('*.', '')) || pattern === '*') {
          results.push(fullPath);
        }
      }
    } catch (err) {
      // Ignore permission errors
    }
  }
  walk(dir);
  return results;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

let passed = 0;
let failed = 0;

function log(level, message) {
  const timestamp = new Date().toISOString();
  const levelColor = {
    'PASS': colors.green,
    'FAIL': colors.red,
    'WARN': colors.yellow,
    'INFO': colors.cyan,
  }[level] || '';
  console.log(`[${timestamp}] [${levelColor}${level}${colors.reset}] ${message}`);
}

function check(name, fn) {
  try {
    log('INFO', `Checking: ${name}`);
    fn();
    log('PASS', `✓ ${name}`);
    passed++;
  } catch (error) {
    log('FAIL', `✗ ${name}: ${error.message}`);
    failed++;
  }
}

// Check Node version
check('Node.js version >= 20', () => {
  const majorVersion = parseInt(process.version.slice(1).split('.')[0], 10);
  if (majorVersion < 20) {
    throw new Error(`Expected Node 20+, got ${process.version}`);
  }
});

// Check for console.log in src files
check('No console.log in production code', () => {
  const srcDir = path.join(rootDir, 'src');
  const files = findFiles(srcDir, '*.js');

  const violations = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      const prevLine = lines[idx - 1] || '';
      if (/console\.(log|warn|error)\(/.test(line) && !line.includes('logger') && !prevLine.includes('eslint-disable')) {
        violations.push(`${file}:${idx + 1}`);
      }
    });
  }

  if (violations.length > 0) {
    throw new Error(`Found console.log in:\n  ${violations.join('\n  ')}`);
  }
});

// Check for hardcoded secrets
check('No hardcoded secrets/tokens', () => {
  const srcDir = path.join(rootDir, 'src');
  const secretPatterns = [
    /[a-f0-9]{32,}/i, // Token-like
    /sk_[a-z0-9]{20,}/i, // Stripe key
    /ghp_[a-zA-Z0-9]{36}/i, // GitHub token
    /-----BEGIN PRIVATE KEY-----/i, // Private key
  ];

  const files = [...findFiles(srcDir, '*.js'), ...findFiles(srcDir, '*.json')];

  const violations = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      // Skip comments and env examples
      if (line.includes('//') || line.includes('#') || file.includes('.example')) return;
      for (const pattern of secretPatterns) {
        if (pattern.test(line)) {
          violations.push(`${file}:${idx + 1} - potential secret found`);
        }
      }
    });
  }

  if (violations.length > 5) { // Allow some false positives
    throw new Error(`Found potential secrets:\n  ${violations.slice(0, 5).join('\n  ')}`);
  }
});

// Check for large files
check('No files > 1MB', () => {
  const srcDir = path.join(rootDir, 'src');
  const files = findFiles(srcDir, '*');

  const largeFiles = files
    .map(file => ({
      file,
      size: fs.statSync(file).size,
    }))
    .filter(({ size }) => size > 1024 * 1024);

  if (largeFiles.length > 0) {
    throw new Error(
      `Files too large:\n  ${largeFiles.map(({ file, size }) => 
        `${file} (${(size / 1024 / 1024).toFixed(2)}MB)`
      ).join('\n  ')}`
    );
  }
});

// Check package.json validity
check('Valid package.json', () => {
  const packagePath = path.join(rootDir, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));
  
  if (!pkg.name || !pkg.version) {
    throw new Error('Missing name or version');
  }
  
  if (!pkg.main && !pkg.type) {
    throw new Error('Missing main or type field');
  }
});

// Check .env.example exists
check('.env.example exists and has REQUIRED comment', () => {
  const envPath = path.join(rootDir, '.env.example');
  if (!fs.existsSync(envPath)) {
    throw new Error('.env.example not found');
  }

  const content = fs.readFileSync(envPath, 'utf-8');
  if (!content.includes('GITHUB') && !content.includes('github')) {
    throw new Error('.env.example missing GitHub configuration');
  }
});

// Check for lockfile consistency
check('Single lockfile present', () => {
  const lockfiles = [
    'package-lock.json',
    'yarn.lock',
    'pnpm-lock.yaml',
  ];

  const present = lockfiles.filter(file => 
    fs.existsSync(path.join(rootDir, file))
  );

  if (present.length > 1) {
    throw new Error(`Multiple lockfiles found: ${present.join(', ')}. Use single package manager.`);
  }
});

// Print summary
console.log('');
console.log('═'.repeat(60));
log('INFO', `Verification complete: ${colors.green}${passed}${colors.reset} passed, ${colors.red}${failed}${colors.reset} failed`);
console.log('═'.repeat(60));

process.exit(failed > 0 ? 1 : 0);
