import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { importSeed, openCatalog, readCatalog, root } from '../src/catalog.mjs';

const stateURL = new URL('catalog/github-refresh.json', root);
const cacheDir = new URL('catalog/.github-cache/', root);
mkdirSync(cacheDir, { recursive: true });
const token = process.env.GITHUB_TOKEN;
const args = process.argv.slice(2);
const limitArg = args.find(arg => arg.startsWith('--limit='));
const slugsArg = args.find(arg => arg.startsWith('--slugs='));
const limit = limitArg ? Math.max(1, Number(limitArg.slice(8)) || 1) : Infinity;

function loadState() {
  if (!existsSync(stateURL)) return { schema: 1, entries: {} };
  const value = JSON.parse(readFileSync(stateURL, 'utf8'));
  return value?.schema === 1 && value.entries && typeof value.entries === 'object'
    ? value : { schema: 1, entries: {} };
}

function cachePath(url) {
  return new URL(createHash('sha256').update(url).digest('hex') + '.json', cacheDir);
}

async function request(url) {
  const file = cachePath(url);
  if (existsSync(file)) {
    const cached = JSON.parse(readFileSync(file, 'utf8'));
    if (Date.now() - Date.parse(cached.cachedAt) < 24 * 60 * 60 * 1000) return cached.body;
  }
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'RustySoft-refresh',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
  if (response.status === 404) return null;
  if (response.status === 403 || response.status === 429) throw new Error('GitHub rate limit reached');
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
  const body = await response.json();
  writeFileSync(file, JSON.stringify({ cachedAt: new Date().toISOString(), body }));
  return body;
}

function writeState(state) {
  const temp = new URL(`github-refresh-${process.pid}.tmp`, cacheDir);
  writeFileSync(temp, JSON.stringify(state, null, 2) + '\n');
  renameSync(temp, stateURL);
}

const db = openCatalog();
importSeed(db);
const apps = readCatalog(db);
db.close();
const wanted = slugsArg
  ? new Set(slugsArg.slice(8).split(',').map(slug => slug.trim()).filter(Boolean))
  : null;
const state = loadState();
const queue = apps.filter(app => !wanted || wanted.has(app.slug)).slice(0, limit);
let succeeded = 0;
let failed = 0;

for (const app of queue) {
  const checkedAt = new Date().toISOString();
  const base = `https://api.github.com/repos/${app.repo}`;
  const previous = state.entries[app.slug] || {};
  try {
    const [repo, release, languages, community] = await Promise.all([
      request(base), request(`${base}/releases/latest`), request(`${base}/languages`), request(`${base}/community/profile`)
    ]);
    if (!repo || repo.private || repo.disabled) throw new Error('Repository unavailable or not public');
    const assets = release?.assets?.filter(asset => typeof asset.name === 'string' && typeof asset.browser_download_url === 'string')
      .map(asset => ({ name: asset.name, url: asset.browser_download_url, size: asset.size, digest: asset.digest || null })) || previous.release?.assets || [];
    state.entries[app.slug] = {
      ...previous,
      slug: app.slug,
      repo: app.repo,
      status: 'verified',
      checkedAt,
      sourceUrls: { repository: base, release: `${base}/releases/latest`, languages: `${base}/languages`, community: `${base}/community/profile` },
      repository: {
        name: repo.name,
        htmlUrl: repo.html_url,
        homepage: repo.homepage || null,
        description: repo.description || null,
        stars: Number.isSafeInteger(repo.stargazers_count) ? repo.stargazers_count : null,
        license: repo.license?.spdx_id || null,
        language: repo.language || null,
        pushedAt: repo.pushed_at || null,
        archived: Boolean(repo.archived)
      },
      languages: languages || previous.languages || {},
      release: release ? {
        tag: release.tag_name,
        publishedAt: release.published_at || null,
        htmlUrl: release.html_url,
        assets
      } : previous.release || null,
      funding: community?.funding_links || previous.funding || []
    };
    succeeded++;
    console.log(`${app.slug}: refreshed`);
  } catch (error) {
    state.entries[app.slug] = { ...previous, slug: app.slug, repo: app.repo, status: 'stale', checkedAt, error: error.message };
    failed++;
    console.error(`${app.slug}: ${error.message}`);
    if (/rate limit/i.test(error.message)) {
      writeState(state);
      break;
    }
  }
  writeState(state);
  await new Promise(resolve => setTimeout(resolve, token ? 150 : 1000));
}

writeState(state);
console.log(`GitHub refresh finished: ${succeeded} succeeded, ${failed} incomplete.`);
if (failed) process.exitCode = 1;
