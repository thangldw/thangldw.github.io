// Check that the external links the site publishes still answer.
// Local tool, needs network: node scripts/check-links.mjs [--all]
// Default: links in js/projects-data.json. --all also scans the HTML pages.
// Exits 1 when a link answers 4xx/5xx or cannot be reached.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['404.html', 'index.html', 'apps/index.html', 'community/index.html', 'japan-pr-guide/index.html'];
const TIMEOUT_MS = 15000;
const CONCURRENCY = 6;

function collectUrls(all) {
  const sources = new Map();
  const add = (url, from) => {
    const clean = url.replace(/&amp;/g, '&');
    if (!sources.has(clean)) sources.set(clean, new Set());
    sources.get(clean).add(from);
  };
  const walk = (value, from) => {
    if (typeof value === 'string') {
      if (/^https?:\/\//.test(value)) add(value, from);
    } else if (value && typeof value === 'object') {
      for (const child of Object.values(value)) walk(child, from);
    }
  };
  walk(JSON.parse(readFileSync(join(root, 'js/projects-data.json'), 'utf8')), 'js/projects-data.json');
  if (all) {
    for (const page of pages) {
      for (const [, url] of readFileSync(join(root, page), 'utf8').matchAll(/<a\b[^>]*\shref="(https?:\/\/[^"]+)"/g)) add(url, page);
    }
  }
  return sources;
}

async function probe(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const response = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS), headers: { 'user-agent': 'link-check' } });
      response.body?.cancel().catch(() => {});
      // Some hosts refuse HEAD; retry those with GET before calling the link broken.
      if (method === 'HEAD' && (response.status === 405 || response.status === 403 || response.status === 404)) continue;
      return { status: response.status, ok: response.status < 400 };
    } catch (error) {
      if (method === 'GET') return { status: error.name === 'TimeoutError' ? 'timeout' : (error.cause?.code || error.cause?.message || error.message), ok: false };
    }
  }
  return { status: 'unreachable', ok: false };
}

const sources = collectUrls(process.argv.includes('--all'));
const urls = [...sources.keys()].sort();
const results = new Map();
let next = 0;
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, urls.length) }, async () => {
  while (next < urls.length) {
    const url = urls[next++];
    results.set(url, await probe(url));
  }
}));

let broken = 0;
for (const url of urls) {
  const { status, ok } = results.get(url);
  if (!ok) broken += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${status} ${url}${ok ? '' : `  (${[...sources.get(url)].join(', ')})`}`);
}
console.log(`\n${urls.length - broken} of ${urls.length} links answered.`);
process.exitCode = broken ? 1 : 0;
