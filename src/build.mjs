import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alternatives, importSeed, openCatalog, readCatalog, root } from './catalog.mjs';
import { agentsPage, alternativePage, categoryPage, categoryTiles, detail, explore, home, layout, simplePage, windowsInstallList } from './views.mjs';
import { restoreSnapshot } from './sync.mjs';
import details from '../catalog/details.json' with { type: 'json' };
import { enrich } from './profile.mjs';
import { landscape } from './landscape.mjs';

const output = new URL('dist/', root);
mkdirSync(new URL('.work/', root), { recursive: true });
const db = openCatalog();
importSeed(db);
const snapshot = new URL('catalog/updates.json', root);
if (existsSync(snapshot)) restoreSnapshot(db, JSON.parse(readFileSync(snapshot, 'utf8')));
const apps = readCatalog(db);
const githubRefreshURL = new URL('catalog/github-refresh.json', root);
const githubRefresh = existsSync(githubRefreshURL) ? JSON.parse(readFileSync(githubRefreshURL, 'utf8')) : { entries: {} };
const refreshedBySlug = githubRefresh.entries || {};
const statsFile = new URL('catalog/stats.json', root);
const stats = existsSync(statsFile) ? JSON.parse(readFileSync(statsFile, 'utf8')) : {};
for (const app of apps) {
  const id = app.slug;
  const refreshed = refreshedBySlug[id];
  if (refreshed?.repository) {
    if (app.website === app.source && refreshed.repository.homepage) app.website = refreshed.repository.homepage;
    app.license ||= refreshed.repository.license;
    app.stars ??= refreshed.repository.stars;
    app.updatedAt ||= refreshed.repository.pushedAt;
    app.githubLanguage ||= refreshed.repository.language;
  }
  if (refreshed?.release) {
    app.releaseAssets = refreshed.release.assets || [];
    app.releaseUrl ||= refreshed.release.htmlUrl;
    app.version ||= refreshed.release.tag;
    app.publishedAt ||= refreshed.release.publishedAt;
  }
  app.githubLanguages = refreshed?.languages || null;
  app.funding = refreshed?.funding || [];
  app.refresh = refreshed ? { status: refreshed.status, checkedAt: refreshed.checkedAt, sourceUrls: refreshed.sourceUrls || {} } : null;
  if (id === 'rustdesk') app.platforms = [...new Set([...app.platforms, 'Android', 'iOS'])];
  const avatar = details.organizations[id];
  if (details.logos[id]) {
    const extension = details.logos[id].endsWith('.png') ? 'png' : 'svg';
    app.logo = `/logos/${id}.${extension}`;
    if (!existsSync(new URL('public' + app.logo, root))) throw new Error('Missing logo for ' + id);
  }
  else if (avatar && /^https:\/\/avatars\.githubusercontent\.com\/u\/\d+\?v=4$/.test(avatar)) app.logo = avatar + '&s=96';
  else {
    const owner = app.repo.split('/')[0];
    if (/^[\w.-]+$/.test(owner)) app.logo = `https://avatars.githubusercontent.com/${owner}?size=96`;
  }
  const count = details.stars[id];
  if (app.stars == null && count) {
    app.approximate = count.endsWith('k');
    app.stars = Math.round(parseFloat(count) * (app.approximate ? 1000 : 1));
  }
  app.replaces = alternatives.filter(([, slug]) => slug === id).map(([name]) => name);
  app.packages = details.packages[id] ?? {};
  app.commands = details.commands[id] ?? {};
  app.guide = details.guides[id] ?? app.source + '#readme';
  if (new URL(app.guide).protocol !== 'https:') throw new Error('Invalid guide URL');
  const latest = stats[app.repo];
  if (app.repositoryUnavailable && latest) app.repositoryUnavailable = false;
  if (app.repositoryUnavailable) {
    app.stars = null;
    app.status = 'stale';
    app.logo = null;
  }
  if (latest) {
    app.stars = latest.stars;
    app.approximate = false;
    app.updatedAt = latest.pushedAt || app.updatedAt;
    const release = latest.release;
    if (release && Date.parse(release.date) > Date.parse(app.publishedAt || app.registryDate || app.catalogReleaseDate || '1970-01-01')) {
      if (app.version !== release.tag) app.releaseAssets = release.files?.length ? release.files : undefined;
      app.version = release.tag;
      app.releaseUrl = release.url;
      app.publishedAt = release.date;
    }
  }
  enrich(app);
}
const categories = db.prepare(`SELECT c.*, count(a.slug) AS count FROM categories c
  JOIN apps a ON a.category = c.slug GROUP BY c.slug ORDER BY count DESC, c.name`).all();
db.close();

function write(path, body) {
  const file = fileURLToPath(new URL(path, output));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}

function page(path, title, active, content, app) {
  const route = '/' + path.replace(/\.html$/, '').replace(/index$/, '');
  write(path, layout(title, active, content, route || '/', app, history));
}

cpSync(new URL('public/', root), output, { recursive: true });
write('valley.svg', landscape());
write('rustysoft.ps1.sha256', createHash('sha256').update(readFileSync(new URL('public/rustysoft.ps1', root))).digest('hex') + '\n');
cpSync(new URL('../node_modules/@vercel/analytics/dist/index.mjs', import.meta.url), new URL('vercel-analytics.js', output));
const historyFile = new URL('catalog/star-history.json', root);
const history = existsSync(historyFile) ? JSON.parse(readFileSync(historyFile, 'utf8')) : null;
page('index.html', 'Discover Better Software', '/', home(apps, categories, history));
page('explore.html', 'Explore', '/explore', explore(apps, categories));
page('saved.html', 'Saved apps', '/saved', explore(apps, categories, true));
page('categories.html', 'Categories', '/categories', simplePage('Categories', '<p>Browse applications by purpose.</p>') + categoryTiles(categories));
for (const category of categories) {
  page(`categories/${category.slug}.html`, category.name, '/categories', categoryPage(category, apps.filter(app => app.category === category.slug)));
}
for (const app of apps) {
  const related = apps.filter(candidate => candidate.category === app.category && candidate.slug !== app.slug).slice(0, 3);
  const replacements = alternatives.filter(([, slug]) => slug === app.slug);
  page(`software/${app.slug}.html`, app.name, '/explore', detail(app, related, replacements), app);
}
page('alternatives.html', 'Alternatives', '/alternatives', alternativePage(alternatives, apps));
page('agents.html', 'For agents', '/agents', agentsPage(apps));
page('install.html', 'Install RustySoft', '/install', simplePage('RustySoft for Windows', '<p>Install the lightweight PowerShell companion to discover Rust apps and manage supported packages through Microsoft WinGet.</p>') + `
  <section class="panel"><h2>Install from PowerShell</h2>
    <p>Windows 10 or 11 with PowerShell and WinGet. The companion installs into your user profile and adds its folder to your user PATH. No administrator rights are required for the companion itself.</p>
    <div class="command"><strong>Quick install</strong><div><code>irm https://rustysoft.vercel.app/install.ps1 | iex</code><button type="button" class="secondary copy" aria-label="Copy RustySoft install command">Copy</button></div></div>
    <p>Only run scripts you trust. Review the installer before executing it. The downloaded companion is checked against its published SHA-256 digest, which is not a digital signature.</p>
    <div class="source-actions"><a class="primary" href="/install.ps1" download>Download installer (.ps1)</a> <a class="secondary" href="/rustysoft.ps1">Review companion source</a> <a class="secondary" href="/rustysoft.ps1.sha256">SHA-256</a></div>
    <p>The installer does not change PowerShell execution policy. If your policy prevents running scripts, use an approved configuration or browse the web catalog.</p>
  </section>
  <section class="panel"><h2>Get started</h2>
    <div class="command"><div><code>rustysoft search ripgrep</code><button type="button" class="secondary copy" aria-label="Copy search command">Copy</button></div></div>
    <div class="command"><div><code>rustysoft install ripgrep</code><button type="button" class="secondary copy" aria-label="Copy package install command">Copy</button></div></div>
    <p>Use <code>rustysoft help</code> for more commands. Install, update and uninstall show the exact WinGet package and request confirmation. Some packages require their own elevation or license acceptance. Unsupported apps have publisher instructions on their catalog pages.</p>
    <p>Run the installer again to update the companion. Run <code>rustysoft self-uninstall</code> to remove the companion and its PATH entry without removing apps.</p>
  </section>` + windowsInstallList(apps));
page('about.html', 'About', '/about', simplePage('About RustySoft', '<p>RustySoft is an independent directory for discovering modern applications, with an emphasis on projects in the Rust ecosystem.</p><p>Listings point to upstream project pages and release notes. Source links and verification dates are available on application pages.</p>'));
page('privacy.html', 'Privacy', '/privacy', simplePage('Privacy', '<p>RustySoft uses Vercel Web Analytics to measure site visits and page views. RustySoft has no user accounts or advertising trackers. Your theme and saved app identifiers stay in local browser storage. Clearing site data removes them. The repository star count and some project images load from GitHub, which receives the image request and your IP address.</p><p>Device detection and catalog searches run in your browser. Selecting Find downloads sends a request for the project release to GitHub, which receives your IP address. Search terms and filters appear in the page URL and can be visible to the hosting provider through standard request logs. External sites apply their own privacy policies.</p>'));
page('terms.html', 'Terms', '/terms', simplePage('Terms', '<p>RustySoft provides software discovery information and links to upstream projects. Software is distributed by its respective publishers and each publisher sets its own license terms.</p><p>Review the upstream documentation for current compatibility, licensing, and download instructions.</p>'));
page('404.html', 'Page missing', '', simplePage('Page not found', '<p>This address has no matching page.</p><a class="primary" href="/explore">Explore software â†’</a>'));
write('api/catalog.json', JSON.stringify({ apps, categories }));
const searchRows = apps.map(({ slug, repo, name, description, category, categoryName, mark, tags, catalogKeywords, kind, stable, releaseDate, repositoryUnavailable, platforms, license, stars, updatedAt, githubLanguage, logo, replaces, approximate }) =>
  ({ slug, repo, name, description, category, categoryName, mark, tags, catalogKeywords, kind, stable, releaseDate, repositoryUnavailable, platforms, license, stars, updatedAt, githubLanguage, logo, replaces, approximate }));
write('api/search.json', JSON.stringify(searchRows));
write('api/health.json', JSON.stringify({ status: 'ok', applications: apps.length }));
const siteUrl = (process.env.SITE_URL || 'https://rustysoft.vercel.app').replace(/\/$/, '');
write('robots.txt', `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`);
if (siteUrl) {
  const urls = ['/', '/explore', '/categories', '/alternatives', '/agents', '/install', ...categories.map(category => `/categories/${category.slug}`), ...apps.map(app => `/software/${app.slug}`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${siteUrl + url}</loc></url>`).join('')}</urlset>`);
}
console.log(`Built RustySoft with ${apps.length} applications and ${categories.length} categories.`);

