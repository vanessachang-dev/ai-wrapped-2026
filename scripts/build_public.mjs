#!/usr/bin/env node
/**
 * Safe-Only Public Build Script (`npm run build:public`)
 * Physically strips every `personal` string and uncensored frustration trigger
 * before compiling into `dist-public/` with `VITE_PUBLIC_SAFE_ONLY=true`.
 * Your local `src/data/wrapped-data.json` is ALWAYS restored intact.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const localPath = path.join(root, 'src', 'data', 'wrapped-data.json');
const examplePath = path.join(root, 'src', 'data', 'wrapped-data.example.json');
const targetPath = fs.existsSync(localPath) ? localPath : examplePath;

function sanitizeNode(val) {
  if (Array.isArray(val)) {
    return val.map(sanitizeNode);
  }
  if (val && typeof val === 'object') {
    const keys = Object.keys(val);
    if (keys.length === 2 && 'personal' in val && 'safe' in val) {
      const safeVal = sanitizeNode(val.safe);
      return { personal: safeVal, safe: safeVal };
    }
    if ('word' in val && 'safeWord' in val && typeof val.safeWord === 'string') {
      return { ...val, word: val.safeWord };
    }
    const out = {};
    for (const k of keys) {
      out[k] = sanitizeNode(val[k]);
    }
    return out;
  }
  return val;
}

const originalRaw = fs.readFileSync(targetPath, 'utf8');
const sanitized = sanitizeNode(JSON.parse(originalRaw));

try {
  fs.writeFileSync(targetPath, JSON.stringify(sanitized, null, 2), 'utf8');
  console.log(`[build:public] Sanitized ${path.basename(targetPath)} for public bundle...`);
  execSync('./node_modules/.bin/vite build --outDir dist-public', {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, VITE_PUBLIC_SAFE_ONLY: 'true' },
  });
  console.log('[build:public] Built clean safe-only bundle in dist-public/');
} finally {
  fs.writeFileSync(targetPath, originalRaw, 'utf8');
  console.log(`[build:public] Restored local ${path.basename(targetPath)}`);
}
