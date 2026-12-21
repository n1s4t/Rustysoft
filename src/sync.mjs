import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { importSeed, openCatalog, readCatalog, root, safeURL, saveRelease, transaction } from './catalog.mjs';

class SourceError extends Error {
  constructor(code, { retry = false, stop = false } = {}) {
    super(code);
    this.retry = retry;
    this.stop = stop;
  }
}

export async function github(path, token, fetcher = fetch, wait = delay) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let problem;
    try {
      const response = await fetcher(`https://api.github.com/repos/${path}`, {
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'RustySoft', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      if (response.ok) return await response.json();
      const limited = response.status === 429 || (response.status === 403 &&
        (response.headers.has('retry-after') || response.headers.get('x-ratelimit-remaining') === '0'));
      if (limited) throw new SourceError('GitHub rate limit', { stop: true });
      throw new SourceError(`GitHub HTTP ${response.status}`, { retry: response.status >= 500, stop: response.status === 401 });
    } catch (error) {
      problem = error instanceof SourceError ? error : new SourceError('GitHub response unavailable', { retry: true });
    }
    if (!problem.retry || attempt === 2) throw problem;
    await wait(500 * 2 ** attempt);
  }
}

export async function updateApp(db, app, get, checked = new Date().toISOString()) {
  const verification = db.prepare('INSERT OR REPLACE INTO verifications VALUES (?, ?, ?, ?)');
  try {
    const repo = await get(app.repo);
    const release = await get(`${app.repo}/releases/latest`);
    const releaseURL = safeURL(release.html_url).href;
    if (typeof repo.full_name !== 'string' || repo.full_name.toLowerCase() !== app.repo.toLowerCase() ||
        repo.private !== false || repo.disabled || repo.archived ||
        !Number.isSafeInteger(repo.stargazers_count) || repo.stargazers_count < 0 ||
        !Number.isFinite(Date.parse(repo.pushed_at)) ||
        typeof release.tag_name !== 'string' || !release.tag_name.trim() || release.tag_name.length > 150 ||
        release.prerelease !== false || release.draft !== false ||
        !Number.isFinite(Date.parse(release.published_at)) ||
        !releaseURL.toLowerCase().startsWith(`https://github.com/${app.repo.toLowerCase()}/releases/tag/`)) {
      throw new SourceError('Unverified repository or release');
    }
    transaction(db, () => {
      const description = typeof repo.description === 'string' ? repo.description.trim() : '';
      if (description && description.length <= 500) db.prepare('UPDATE apps SET description = ? WHERE slug = ?').run(description, app.slug);
      db.prepare('UPDATE github SET stars = ?, updated = ?, language = ? WHERE app = ?')
        .run(repo.stargazers_count, repo.pushed_at, typeof repo.language === 'string' ? repo.language : null, app.slug);
      saveRelease(db, app.slug, release.tag_name, releaseURL, release.published_at);
      verification.run(app.slug, checked, 'verified', null);
    });
    return { ok: true };
  } catch (error) {
    const reason = error instanceof SourceError ? error.message : 'Invalid upstream data or local write failure';
    verification.run(app.slug, checked, 'stale', reason);
    return { ok: false, stop: Boolean(error.stop), reason };
  }
}

export function restoreSnapshot(db, snapshot) {
  const entries = new Map(snapshot.map(app => [app.slug, app]));
  transaction(db, () => {
    for (const app of readCatalog(db)) {
      const entry = entries.get(app.slug);
      if (!entry || entry.checkedAt <= app.checkedAt) continue;
      if (entry.repo !== app.repo || !['verified', 'stale'].includes(entry.status) ||
          !Number.isFinite(Date.parse(entry.checkedAt)) || !Number.isFinite(Date.parse(entry.verifiedAt)) ||
          entry.verifiedAt > entry.checkedAt || Boolean(entry.version) !== Boolean(entry.releaseUrl) ||
          typeof entry.description !== 'string' || !entry.description.trim() || entry.description.length > 500 ||
          !(entry.stars === null || (Number.isSafeInteger(entry.stars) && entry.stars >= 0)) ||
          (entry.releaseUrl && !safeURL(entry.releaseUrl).href.startsWith(`https://github.com/${app.repo}/releases/tag/`))) {
        throw new Error('Invalid synchronization snapshot');
      }
      db.prepare('UPDATE apps SET description = ? WHERE slug = ?').run(entry.description, app.slug);
      db.prepare('UPDATE github SET stars = ?, updated = ?, language = ? WHERE app = ?')
        .run(entry.stars, entry.updatedAt, entry.githubLanguage, app.slug);
      if (entry.releaseUrl) saveRelease(db, app.slug, entry.version, entry.releaseUrl, entry.publishedAt);
      const log = db.prepare('INSERT OR IGNORE INTO verifications VALUES (?, ?, ?, ?)');
      log.run(app.slug, entry.verifiedAt, 'verified', null);
      if (entry.status === 'stale') log.run(app.slug, entry.checkedAt, 'stale', entry.lastError);
    }
  });
}

async function sync() {
  if (process.env.RUSTYSOFT_SYNC !== '1') {
    console.log('Synchronization disabled. Set RUSTYSOFT_SYNC=1 to enable an update.');
    return;
  }
  mkdirSync(new URL('.work/', root), { recursive: true });
  const db = openCatalog(fileURLToPath(new URL('.work/catalog.sqlite', root)));
  const destination = new URL('catalog/updates.json', root);
  importSeed(db);
  if (existsSync(destination)) restoreSnapshot(db, JSON.parse(readFileSync(destination, 'utf8')));
  const job = db.prepare('INSERT INTO jobs(started) VALUES (?)').run(new Date().toISOString());
  let succeeded = 0;
  let failed = 0;
  let consecutiveFailures = 0;
  try {
    for (const app of readCatalog(db)) {
      const result = await updateApp(db, app, path => github(path, process.env.GITHUB_TOKEN));
      if (result.ok) {
        succeeded++;
        consecutiveFailures = 0;
        console.log(`${app.slug}: verified`);
      } else {
        failed++;
        consecutiveFailures++;
        console.error(`${app.slug}: ${result.reason}`);
      }
      if (result.stop || consecutiveFailures === 3) break;
      await delay(750);
    }
    const temp = new URL(`catalog/.updates-${process.pid}.tmp`, root);
    writeFileSync(temp, JSON.stringify(readCatalog(db), null, 2) + '\n');
    renameSync(temp, destination);
  } finally {
    db.prepare('UPDATE jobs SET finished=?, succeeded=?, failed=? WHERE id=?')
      .run(new Date().toISOString(), succeeded, failed, job.lastInsertRowid);
    db.close();
    console.log(`Synchronization finished: ${succeeded} succeeded, ${failed} failed.`);
    if (failed) process.exitCode = 1;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await sync();
