import assert from 'node:assert/strict';
import test from 'node:test';
import { importSeed, openCatalog, readCatalog, safeURL, seed } from '../src/catalog.mjs';
import { github, restoreSnapshot, updateApp } from '../src/sync.mjs';
import { searchCatalog } from '../public/search.js';
import { card } from '../src/views.mjs';
import registry from '../catalog/registry.json' with { type: 'json' };
import custom from '../catalog/custom.json' with { type: 'json' };
import { statsFor } from '../scripts/catalog-stats.mjs';
import { missingApps } from '../scripts/import-rustyard.mjs';

test('catalog imports preserve existing projects, resolve aliases and accept structured alternatives', () => {
  const existing = [{ id: 'oxcage', repo: 'oxcorp-id/oxcage' }];
  const remote = { items: [
    { id: 'oxcage', repository: 'https://github.com/ncholis/oxcage' },
    { id: 'sample', name: 'Sample', repository: 'https://github.com/owner/sample', description: 'A utility.',
      gui: true, kind: 'application', replaces: ['Original', { name: 'Another' }, { name: 'Original' }] }
  ] };
  const added = missingApps(remote, existing);
  assert.equal(added.length, 1);
  assert.equal(added[0].kind, 'Desktop');
  assert.deepEqual(added[0].platforms, []);
  assert.deepEqual(added[0].replaces, ['Original', 'Another']);
  assert.deepEqual(missingApps(remote, [...existing, ...added]), []);
  assert.equal(existing.length, 1);
});

test('GitHub snapshots accept zero stars and only matching stable releases', () => {
  const latestRelease = { tagName: 'v2', publishedAt: '2026-02-15T10:00:00Z', url: 'https://github.com/example/app/releases/tag/v2' };
  const row = { nameWithOwner: 'example/app', stargazerCount: 0, latestRelease };
  const stats = statsFor('example/app', row);
  assert.equal(stats.stars, 0);
  assert.equal(stats.release.tag, 'v2');
  assert.equal(statsFor('other/app', row), null);
  assert.equal(statsFor('example/app', null), null);
  assert.equal(statsFor('example/app', { ...row, isPrivate: true }), null);
  latestRelease.isPrerelease = true;
  assert.equal(statsFor('example/app', row).release, undefined);
  assert.deepEqual(statsFor('example/app', row, stats), stats);
});

test('all public registry and manifest records resolve to unique local pages', () => {
  const db = openCatalog();
  importSeed(db);
  const apps = readCatalog(db);
  assert.equal(registry.items.filter(item => item.source.endsWith('/apps.json')).length, 209);
  assert.equal(registry.items.filter(item => item.source.endsWith('.toml')).length, 61);
  assert.deepEqual(apps.map(app => app.slug).sort(), [...registry.items, ...custom].map(item => item.id).sort());
  for (const app of apps) {
    assert.ok(app.description && app.name && app.categoryName);
    assert.equal(app.source, 'https://github.com/' + app.repo);
    assert.ok(card(app).includes('href="/software/' + app.slug + '"'));
  }
  db.close();
});

test('seed imports twice with unique applications, tags, and valid foreign keys', () => {
  const db = openCatalog();
  assert.equal(importSeed(db), seed.length);
  assert.equal(importSeed(db), seed.length);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
  assert.equal(readCatalog(db).filter(app => app.status === 'verified').length, seed.length);
  assert.equal(new Set(readCatalog(db).map(app => app.repo.toLowerCase())).size, seed.length);
  db.close();
});

test('duplicate repository and conflicting slug roll back the full transaction', () => {
  const db = openCatalog();
  const original = seed.find(app => app.slug === 'ripgrep');
  assert.throws(() => importSeed(db, [original, { ...original, slug: 'duplicate' }]));
  assert.equal(readCatalog(db).length, 0);
  assert.throws(() => importSeed(db, [original, { ...seed[1], slug: original.slug }]));
  assert.equal(readCatalog(db).length, 0);
  db.close();
});

test('search combines names, tags, description, category, platform and license', () => {
  const db = openCatalog();
  importSeed(db);
  const apps = readCatalog(db);
  assert.deepEqual(searchCatalog(apps, { q: 'grep regex', category: 'search-files', platform: 'Windows', license: 'MIT OR Unlicense' }).map(a => a.slug), ['ripgrep']);
  assert.equal(searchCatalog(apps, { q: 'modal' })[0].slug, 'helix');
  assert.equal(searchCatalog(apps, { q: 'filesystem', category: 'editors' }).length, 0);
  assert.equal(searchCatalog(apps, { sort: 'stars' })[0].stars, Math.max(...apps.map(app => app.stars ?? 0)));
  assert.equal(searchCatalog(apps, { sort: 'recent' })[0].slug, 'zed');
  assert.equal(searchCatalog(apps)[0].slug, apps[0].slug);
  db.close();
});

test('search ranks intent, supports feature filters, and tolerates small typos', () => {
  const db = openCatalog();
  importSeed(db);
  const apps = readCatalog(db);
  assert.equal(searchCatalog(apps, { q: 'vscode' })[0].slug, 'zed');
  assert.equal(searchCatalog(apps, { q: 'ripgreb' })[0].slug, 'ripgrep');
  assert.ok(searchCatalog(apps, { feature: 'modal' }).some(app => app.slug === 'helix'));
  assert.equal(searchCatalog(apps, { q: 'grep', sort: 'stars' })[0].slug, 'ripgrep');
  db.close();
});

test('URL trust, HTML escaping and invalid release origin', () => {
  for (const url of ['javascript:alert(1)', 'http://example.org', 'https://user:pass@example.org', 'https://example.org:1234']) {
    assert.throws(() => safeURL(url));
  }
  const db = openCatalog();
  assert.throws(() => importSeed(db, [{ ...seed[0], releaseUrl: 'https://example.org/file' }]));
  importSeed(db);
  const rendered = card({ ...readCatalog(db)[0], description: '<script>alert(1)</script>' });
  assert.equal(rendered.includes('<script>'), false);
  assert.ok(rendered.includes('&lt;script&gt;'));
  db.close();
});

test('successful sync survives a source failure, repeated seed and fresh restore', async () => {
  const db = openCatalog();
  importSeed(db);
  const initial = readCatalog(db).find(app => app.slug === 'ripgrep');
  const repo = { full_name: initial.repo, private: false, stargazers_count: 72000,
    pushed_at: '2026-12-19T00:00:00Z', language: 'Rust', description: 'Verified upstream description' };
  const release = { tag_name: 'example-test-version', html_url: `https://github.com/${initial.repo}/releases/tag/example-test-version`,
    draft: false, prerelease: false, published_at: '2026-12-19T00:00:00Z' };
  const success = await updateApp(db, initial, async path => path === initial.repo ? repo : release, '2026-12-19T00:01:00Z');
  assert.ok(success.ok);
  const failure = await updateApp(db, initial, async () => { throw new Error('secret details'); }, '2026-12-20T00:01:00Z');
  assert.equal(failure.ok, false);
  importSeed(db);
  const result = readCatalog(db).find(app => app.slug === initial.slug);
  assert.equal(result.stars, 72000);
  assert.equal(result.status, 'stale');
  assert.equal(result.version, release.tag_name);
  assert.equal(result.verifiedAt, '2026-12-19T00:01:00Z');
  assert.ok(!result.lastError.includes('secret details'));
  const restored = openCatalog();
  importSeed(restored);
  restoreSnapshot(restored, readCatalog(db));
  assert.deepEqual(readCatalog(restored).find(app => app.slug === initial.slug), result);
  restored.close();
  db.close();
});

test('API retries are capped and rate limits stop the run', async () => {
  let calls = 0;
  const delays = [];
  await assert.rejects(github('owner/repo', '', async () => {
    calls++;
    return new Response(null, { status: 503 });
  }, async ms => { delays.push(ms); }), /503/);
  assert.equal(calls, 3);
  assert.deepEqual(delays, [500, 1000]);
  await assert.rejects(github('owner/repo', '', async () => new Response(null, { status: 429 })), { stop: true });
});
