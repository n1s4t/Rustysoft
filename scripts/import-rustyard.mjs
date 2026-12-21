import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const remotePath = join(process.env.TEMP, 'rustyard-apps.json');
const remote = JSON.parse(await readFile(remotePath, 'utf8'));
const registry = JSON.parse(await readFile('catalog/registry.json', 'utf8'));
const custom = JSON.parse(await readFile('catalog/custom.json', 'utf8'));
const seen = new Set([...registry.items, ...custom].map(item => item.repo.toLowerCase()));
const platforms = new Set(['windows', 'macos', 'linux']);
const additions = [];

for (const item of remote.items) {
  let repo;
  try {
    const url = new URL(item.repository || '');
    if (url.hostname !== 'github.com') continue;
    repo = url.pathname.replace(/^\//, '').replace(/\/$/, '').replace(/\.git$/, '');
  } catch {
    continue;
  }
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || seen.has(repo.toLowerCase())) continue;

  const replaces = Array.isArray(item.replaces)
    ? item.replaces.filter(value => typeof value === 'string' && value.trim())
    : [];
  const category = typeof item.category === 'string' && item.category.trim()
    ? item.category.trim()
    : 'development';
  const description = typeof item.description === 'string' && item.description.trim()
    ? item.description.trim()
    : `A Rust-first ${category} tool${replaces[0] ? ` for ${replaces[0]}` : ''}.`;
  const supported = (item.platforms || []).filter(value => platforms.has(value));
  let homepage = null;
  try {
    const url = new URL(item.homepage || '');
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port) homepage = url.href;
  } catch {}

  additions.push({
    id: item.id,
    name: item.name || item.id,
    repo,
    description,
    category,
    platforms: supported.length ? supported : ['windows', 'macos', 'linux'],
    replaces,
    license: item.license || null,
    stars: Number.isFinite(item.stars) ? item.stars : 0,
    homepage,
    latestVersion: item.latest_version || null,
    releasedAt: item.released_at || null,
    kind: item.kind || null,
    rustPercent: Number.isFinite(item.rust_percent) ? item.rust_percent : null,
    features: Array.isArray(item.features) ? item.features : [],
    keywords: Array.isArray(item.keywords) ? item.keywords : [],
    install: item.install || null,
    source: 'https://rustyard.store/api/v1/apps.json',
    retrievedAt: remote.generated_at || new Date().toISOString()
  });
  seen.add(repo.toLowerCase());
}

await writeFile('catalog/custom.json', JSON.stringify(additions, null, 2) + '\n');
console.log(`Imported ${additions.length} tools from ${remote.items.length} Rustyard records.`);
