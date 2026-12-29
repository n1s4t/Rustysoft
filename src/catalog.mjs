import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

export const root = new URL('../', import.meta.url);
const curated = JSON.parse(readFileSync(new URL('catalog/seed.json', root), 'utf8'));
const registry = JSON.parse(readFileSync(new URL('catalog/registry.json', root), 'utf8'));
const custom = JSON.parse(readFileSync(new URL('catalog/custom.json', root), 'utf8'));
for (const item of custom) {
  if (registry.items.some(existing => existing.id === item.id || existing.repo.toLowerCase() === item.repo.toLowerCase())) throw new Error('Custom tool duplicates an imported tool');
  registry.items.push(item);
}
const registryById = new Map(registry.items.map(item => [item.id, item]));
const systems = { windows: 'Windows', macos: 'macOS', linux: 'Linux' };
export const seed = registry.items.map(item => {
  const review = curated.find(app => app.slug === item.id);
  if (review && review.repo !== item.repo) throw new Error('Conflicting project identity');
  const source = 'https://github.com/' + item.repo;
  return {
    slug: item.id, name: item.name, repo: item.repo, source,
    website: item.homepage || source,
    category: item.category[0].toUpperCase() + item.category.slice(1),
    description: item.description, license: item.license ?? null,
    githubLanguage: null, updatedAt: null, featured: false, mark: item.name.slice(0, 2),
    verifiedAt: item.retrievedAt || registry.retrievedAt, version: null, releaseUrl: null, publishedAt: null,
    ...review,
    platforms: review?.platforms.length ? review.platforms : item.platforms.map(os => systems[os]),
    stars: review?.stars ?? item.stars ?? null,
    tags: [...new Set([...(review?.tags ?? []), ...item.replaces])],
    catalogVersion: item.latestVersion ?? null,
    catalogReleaseDate: item.releasedAt ?? null,
    catalogKind: item.kind ?? null,
    catalogRustPercent: item.rustPercent ?? null,
    catalogFeatures: item.features ?? [],
    catalogKeywords: item.keywords ?? [],
    catalogInstall: item.install ?? null
  };
});
export const slugify = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const platforms = ['Windows', 'macOS', 'Linux'];
export const alternatives = [
  ['grep', 'ripgrep', 'Recursive text search', 'ripgrep searches project trees with ignore rules. Review regex and command-line differences before replacing scripts.'],
  ['find', 'fd', 'File and directory discovery', 'fd offers a shorter syntax and skips hidden and ignored files by default.'],
  ['cat', 'bat', 'Reading source files', 'bat adds terminal syntax highlighting and paging for interactive reading.'],
  ['cd', 'zoxide', 'Directory navigation', 'zoxide prioritizes directories you use frequently and integrates with a shell.'],
  ['Visual Studio Code', 'zed', 'Collaborative code editing', 'Zed supports collaborative editing and has its own extension ecosystem.'],
  ['Vim', 'helix', 'Modal editing', 'Helix uses selection-first editing, with commands and keybindings distinct from Vim.'],
  ['TeamViewer', 'rustdesk', 'Remote desktop', 'RustDesk supports self-hosted remote access infrastructure.'],
  ['pip', 'uv', 'Python dependency management', 'uv provides a pip-compatible interface and additional project-management workflows.']
];
for (const item of registry.items) {
  for (const original of item.replaces) {
    if (alternatives.some(([name, slug]) => slug === item.id && (name === original || (name === 'Visual Studio Code' && original === 'VS Code')))) continue;
    alternatives.push([original, item.id, 'Listed by Rustyard', seed.find(app => app.slug === item.id).description]);
  }
}

export function safeURL(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port) throw new Error('Invalid public URL');
  return url;
}

export function openCatalog(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS categories (slug TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS platforms (name TEXT PRIMARY KEY) STRICT;
    CREATE TABLE IF NOT EXISTS tags (name TEXT PRIMARY KEY) STRICT;
    CREATE TABLE IF NOT EXISTS apps (
      slug TEXT PRIMARY KEY, repo TEXT UNIQUE COLLATE NOCASE NOT NULL, name TEXT NOT NULL,
      category TEXT NOT NULL REFERENCES categories(slug), description TEXT NOT NULL, website TEXT NOT NULL,
      license TEXT, mark TEXT NOT NULL, featured INTEGER NOT NULL CHECK(featured IN (0,1))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS app_platforms (
      app TEXT REFERENCES apps(slug), platform TEXT REFERENCES platforms(name), PRIMARY KEY(app, platform)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS app_tags (
      app TEXT REFERENCES apps(slug), tag TEXT REFERENCES tags(name), PRIMARY KEY(app, tag)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS alternatives (
      original TEXT NOT NULL, app TEXT REFERENCES apps(slug), use_case TEXT NOT NULL, notes TEXT NOT NULL,
      PRIMARY KEY(original, app)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS github (
      app TEXT PRIMARY KEY REFERENCES apps(slug), stars INTEGER CHECK(stars >= 0), updated TEXT, language TEXT
    ) STRICT;
    CREATE TABLE IF NOT EXISTS releases (
      app TEXT REFERENCES apps(slug), version TEXT NOT NULL, url TEXT NOT NULL, published TEXT,
      current INTEGER NOT NULL CHECK(current IN (0,1)), PRIMARY KEY(app, version)
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS current_release ON releases(app) WHERE current = 1;
    CREATE TABLE IF NOT EXISTS sources (app TEXT PRIMARY KEY REFERENCES apps(slug), url TEXT UNIQUE NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS verifications (
      app TEXT REFERENCES apps(slug), checked TEXT NOT NULL, status TEXT NOT NULL,
      error TEXT, PRIMARY KEY(app, checked)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY, started TEXT NOT NULL, finished TEXT, succeeded INTEGER, failed INTEGER
    ) STRICT;
    CREATE INDEX IF NOT EXISTS apps_category ON apps(category, name);
    CREATE INDEX IF NOT EXISTS platform_lookup ON app_platforms(platform, app);
    CREATE INDEX IF NOT EXISTS tag_lookup ON app_tags(tag, app);
    CREATE INDEX IF NOT EXISTS github_stars ON github(stars DESC);
  `);
  return db;
}

export function transaction(db, action) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = action();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function saveRelease(db, slug, version, url, published) {
  db.prepare('UPDATE releases SET current = 0 WHERE app = ?').run(slug);
  db.prepare(`INSERT INTO releases VALUES (?, ?, ?, ?, 1)
    ON CONFLICT(app, version) DO UPDATE SET url=excluded.url, published=excluded.published, current=1`)
    .run(slug, version, url, published);
}

export function validate(app) {
  const fields = [app.name, app.description, app.category, app.mark];
  if (!fields.every(field => typeof field === 'string' && field.trim() && field.length <= 500) ||
      !/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(app.slug) ||
      !/^[\w.-]+\/[\w.-]+$/.test(app.repo) ||
      !app.platforms.every(platform => platforms.includes(platform)) ||
      !app.tags.every(tag => typeof tag === 'string' && tag.length > 0 && tag.length < 64) ||
      !Number.isFinite(Date.parse(app.verifiedAt))) throw new Error('Invalid catalog record');
  safeURL(app.website);
  if (safeURL(app.source).href !== `https://github.com/${app.repo}` ||
      Boolean(app.releaseUrl) !== Boolean(app.version) ||
      (app.releaseUrl && !safeURL(app.releaseUrl).href.startsWith(`https://github.com/${app.repo}/releases/tag/`))) {
    throw new Error('Repository provenance mismatch');
  }
}

export function importSeed(db, records = seed) {
  const appCount = db.prepare('SELECT count(*) AS count FROM apps');
  return transaction(db, () => {
    for (const app of records) {
      validate(app);
      const category = slugify(app.category);
      db.prepare('INSERT OR IGNORE INTO categories VALUES (?, ?)').run(category, app.category);
      const result = db.prepare('INSERT INTO apps VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING')
        .run(app.slug, app.repo, app.name, category, app.description, app.website, app.license, app.mark, +app.featured);
      if (!result.changes) {
        if (db.prepare('SELECT repo FROM apps WHERE slug = ?').get(app.slug).repo !== app.repo) throw new Error('Slug collision');
        continue;
      }
      for (const platform of app.platforms) {
        db.prepare('INSERT OR IGNORE INTO platforms VALUES (?)').run(platform);
        db.prepare('INSERT INTO app_platforms VALUES (?, ?)').run(app.slug, platform);
      }
      for (const tag of app.tags) {
        db.prepare('INSERT OR IGNORE INTO tags VALUES (?)').run(tag);
        db.prepare('INSERT INTO app_tags VALUES (?, ?)').run(app.slug, tag);
      }
      db.prepare('INSERT INTO github VALUES (?, ?, ?, ?)').run(app.slug, app.stars, app.updatedAt, app.githubLanguage);
      db.prepare('INSERT INTO sources VALUES (?, ?)').run(app.slug, app.source);
      db.prepare("INSERT INTO verifications VALUES (?, ?, 'verified', NULL)").run(app.slug, app.verifiedAt);
      if (app.releaseUrl) saveRelease(db, app.slug, app.version, app.releaseUrl, app.publishedAt);
    }
    for (const entry of alternatives) {
      if (db.prepare('SELECT 1 FROM apps WHERE slug = ?').get(entry[1])) {
        db.prepare('INSERT OR IGNORE INTO alternatives VALUES (?, ?, ?, ?)').run(...entry);
      }
    }
    return appCount.get().count;
  });
}

export function readCatalog(db) {
  return db.prepare(`SELECT a.*, c.name AS categoryName, s.url AS source, g.stars, g.updated AS updatedAt,
    g.language AS githubLanguage, r.version, r.url AS releaseUrl, r.published AS publishedAt,
    (SELECT json_group_array(platform) FROM app_platforms WHERE app=a.slug) AS platforms,
    (SELECT json_group_array(tag) FROM app_tags WHERE app=a.slug) AS tags,
    (SELECT max(checked) FROM verifications WHERE app=a.slug AND status='verified') AS verifiedAt,
    (SELECT status FROM verifications WHERE app=a.slug ORDER BY checked DESC LIMIT 1) AS status,
    (SELECT checked FROM verifications WHERE app=a.slug ORDER BY checked DESC LIMIT 1) AS checkedAt,
    (SELECT error FROM verifications WHERE app=a.slug ORDER BY checked DESC LIMIT 1) AS lastError
    FROM apps a JOIN categories c ON c.slug=a.category JOIN sources s ON s.app=a.slug
    LEFT JOIN github g ON g.app=a.slug LEFT JOIN releases r ON r.app=a.slug AND r.current=1
    ORDER BY a.name COLLATE NOCASE`).all().map(app => ({
    ...app, platforms: JSON.parse(app.platforms), tags: JSON.parse(app.tags),
    catalogVersion: registryById.get(app.slug).latestVersion ?? null,
    catalogReleaseDate: registryById.get(app.slug).releasedAt ?? null,
    catalogKind: registryById.get(app.slug).kind ?? null,
    catalogRustPercent: registryById.get(app.slug).rustPercent ?? null,
    catalogFeatures: registryById.get(app.slug).features ?? [],
    catalogKeywords: registryById.get(app.slug).keywords ?? [],
    catalogInstall: registryById.get(app.slug).install ?? null,
    registrySource: safeURL(registryById.get(app.slug).source).href,
    unofficial: registryById.get(app.slug).unofficial || null,
    repositoryUnavailable: Boolean(registryById.get(app.slug).repositoryUnavailable),
    reportedAdvisories: Boolean(registryById.get(app.slug).reportedAdvisories),
    registryVersion: registryById.get(app.slug).version ?? null,
    registryDate: registryById.get(app.slug).date ?? null,
    reviewed: curated.some(entry => entry.slug === app.slug)
  }));
}
