import { faWindows, faApple, faLinux, faGithub } from '@fortawesome/free-brands-svg-icons';

// Font Awesome Free by Fonticons, Inc. https://fontawesome.com/license/free (CC BY 4.0)
function icon({ icon: [width, height,,, path] }) {
  return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 ${width} ${height}" fill="currentColor"><path d="${path}"/></svg>`;
}
import { escape, categoryArt, card, saveButton, logo, starCount } from '../public/card.js';
export { card };

const glass = '<span aria-hidden="true" class="glass"></span>';
const brandMark = '<span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>';
const wordmark = brandMark + '<span>Rusty<span class="brand-soft">Soft</span></span>';

export function layout(title, active, content, route = active || '/', app, history) {
  const link = (url, label) => `<a href="${url}" ${active === url ? 'aria-current="page"' : ''}>${label}</a>`;
  const siteUrl = (process.env.SITE_URL || 'https://rustysoft.vercel.app').replace(/\/$/, '');
  const canonical = siteUrl ? `${siteUrl}${route === '/' ? '/' : route}` : '';
  const description = app ? `${app.name} — ${app.description}` : route === '/' ? 'Discover Rust-powered apps and alternatives to everyday software. Compare features, explore supported platforms, and find official downloads on RustySoft.' : `Explore ${title} on RustySoft. Discover Rust-powered software, compare alternatives, and find official project links and downloads.`;
  const seoTitle = app ? `${app.name} – ${app.categoryName} software · RustySoft` : route === '/' ? 'RustySoft: Discover Rust Apps & Software Alternatives' : `${title} · RustySoft`;
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#eef2f0">
  <meta name="description" content="${escape(description)}">
  <meta property="og:title" content="${escape(seoTitle)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="RustySoft">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:image" content="${escape(siteUrl)}/social-preview.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:alt" content="RustySoft — Discover your next Rust-powered app. Explore apps, compare alternatives, find official downloads.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(seoTitle)}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${escape(siteUrl)}/social-preview.png">
  <meta name="twitter:image:alt" content="RustySoft — Discover your next Rust-powered app.">
  ${canonical ? `<link rel="canonical" href="${escape(canonical)}">` : ''}
  ${app || route === '/' ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', url: canonical,
    ...(app ? { '@type': 'SoftwareApplication', name: app.name, description: app.description,
      operatingSystem: app.platforms, applicationCategory: app.categoryName,
      sameAs: app.repo && !app.repositoryUnavailable ? 'https://github.com/' + app.repo : undefined }
      : { '@type': 'WebSite', name: 'RustySoft', description })
  }).replaceAll('<', '\\u003c')}</script>` : ''}
  <title>${escape(seoTitle)}</title>
  <link rel="icon" type="image/svg+xml" href="/brand.svg">
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/studio.css">
  <script src="/theme.js"></script>
  <script src="/client.js" type="module"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="header"><div class="wrap header-inner">
    <a class="brand" href="/" aria-label="RustySoft home">${wordmark}</a>
    <button type="button" class="menu-toggle" aria-controls="main-nav" aria-expanded="false" aria-label="Navigation menu" hidden><span aria-hidden="true"></span></button>
    <nav id="main-nav" aria-label="Main navigation">${link('/explore', 'Explore')}${link('/categories', 'Categories')}${link('/alternatives', 'Alternatives')}${link('/agents', 'For agents')}${link('/saved', 'Saved')}${link('/install', 'Download')}</nav>
    <div class="header-actions">
      <a href="/explore#catalog-search" class="nav-search" aria-label="Search software">${glass}<span>Search</span></a>
      <a class="repo" href="https://github.com/n1s4t/Rustysoft" target="_blank" rel="noopener noreferrer" aria-label="RustySoft on GitHub (opens a new tab)">${icon(faGithub)}<span>GitHub</span><b aria-hidden="true">★</b><strong id="repo-stars">${history?.total ?? ''}</strong></a>
      <button class="theme" type="button" aria-label="Switch to light theme">&#x263C;</button></div>
  </div></header>
  <main id="main" class="wrap"><div id="save-error" role="alert"></div>${content}</main>
  <footer class="footer" id="footer">
    <div class="valley" aria-hidden="true"><div class="panorama"><div class="express"></div></div></div>
    <div class="wrap">
      <div class="station">
        <div class="station-info">
          <a class="brand" href="/" aria-label="RustySoft home">${wordmark}</a>
          <p>Discover Rust apps for Windows, macOS and Linux.</p>
          <a class="station-repo" href="https://github.com/n1s4t/Rustysoft">${icon(faGithub)} RustySoft on GitHub <span id="footer-stars">${history ? '★ ' + history.total : ''}</span></a>
        </div>
        <nav aria-label="Browse software">
          <strong>Discover</strong>
          <a href="/explore?kind=Desktop">Desktop apps</a><a href="/explore?kind=Terminal">Terminal tools</a>
          <a href="/explore?sort=releases">New releases</a><a href="/explore?sort=stars">Most starred</a>
        </nav>
        <nav aria-label="Contribute">
          <strong>Contribute</strong>
          <a href="https://github.com/n1s4t/Rustysoft/issues/new?template=tool.yml">Suggest a tool</a>
          <a href="https://github.com/n1s4t/Rustysoft/issues">Report an issue</a>
          <a href="/api/catalog.json">Catalog JSON</a><a href="/llms.txt">AI guide</a>
        </nav>
      </div>
      <div class="station-base">
        <nav aria-label="Site information"><a href="/install">Windows CLI</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="https://fontawesome.com/license/free">Font Awesome (CC BY 4.0)</a></nav>
        <button type="button" id="train-motion" hidden>Pause train</button><a href="#main">Back to top ↑</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

export function searchBox(id = 'catalog-search') {
  return `<div class="searchbox">${glass}<label class="sr" for="${id}">Search software</label><input id="${id}" type="search" name="q" maxlength="100" placeholder="Search apps, or a program you use" autocomplete="off"><button class="key" type="button" aria-label="Focus search">/</button></div>`;
}

export const cards = apps => `<div class="grid">${apps.map(card).join('')}</div>`;

function heading(title, subtitle, url, label) {
  return `<div class="section-head"><div><h2>${escape(title)}</h2><p>${escape(subtitle)}</p></div>${url ? `<a class="text-link" href="${url}">${escape(label)} <span aria-hidden="true">→</span></a>` : ''}</div>`;
}

export function categoryTiles(categories) {
  return `<div class="categories-grid">${categories.map(category => {
    const [symbol, tint] = categoryArt[category.slug] || ['◇', 'blue'];
    return `<a class="category-card" href="/categories/${category.slug}"><span class="app-mark ${tint}" aria-hidden="true">${escape(symbol)}</span><span><strong>${escape(category.name)}</strong><small>${category.count} ${category.count === 1 ? 'application' : 'applications'}</small></span><span class="tile-arrow" aria-hidden="true">↗</span></a>`;
  }).join('')}</div>`;
}

function homeRanking(title, entries, description, sort) {
  return `<section class="home-ranking">
    <div class="rank-title"><h2>${title}</h2><a href="/explore?sort=${sort}" aria-label="View all ${escape(title.toLowerCase())}">View all →</a></div>
    <ol role="list">${entries.slice(0, 5).map((app, index) => `<li>
      <a href="/software/${escape(app.slug)}">
        <span class="home-rank-number" aria-hidden="true">${index + 1}</span>
        ${logo(app)}
        <span class="home-rank-name"><strong>${escape(app.name)}</strong><small>${escape(description(app))}</small></span>
        ${app.stars == null ? '' : `<span class="home-rank-stars" aria-label="${starCount(app, true)} GitHub stars"><b aria-hidden="true">★</b> ${starCount(app)}</span>`}
      </a>
    </li>`).join('')}</ol>
  </section>`;
}

function starChart(history) {
  if (!history) return '<p>Star history will appear after the first GitHub update.</p>';
  const start = Date.parse(history.created);
  const end = Math.max(start, Date.parse(new Date().toISOString().slice(0, 10)));
  const dayCount = (end - start) / 86400000 + 1;
  const date = time => new Date(time).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric', timeZone:'UTC' });
  let count = 0, path = 'M8 100';
  const points = Object.entries(history.days).sort(([a], [b]) => a.localeCompare(b)).map(([day, value]) => {
    count += value;
    const x = 8 + Math.round(484 * ((Date.parse(day) - start) / 86400000 + 0.5) / dayCount);
    const y = 100 - Math.round(84 * count / Math.max(history.total, 1));
    path += `H${x}V${y}`;
    return `<circle cx="${x}" cy="${y}" r="4"><title>${date(day)} · ${count}</title></circle>`;
  });
  path += 'H492';
  return `<div class="star-heading"><h3>Star history</h3><strong>★ ${history.total.toLocaleString('en-US')}</strong></div>
    <svg viewBox="0 0 500 110" role="img" aria-label="${history.total} current GitHub stars since ${date(start)}">
      <defs>
        <linearGradient id="sunset-fill" x2="0" y2="1"><stop stop-color="var(--showcase-accent)" stop-opacity=".44"/><stop offset="1" stop-color="var(--showcase-accent)" stop-opacity=".02"/></linearGradient>
        <pattern id="plot-grid" width="22" height="21" patternUnits="userSpaceOnUse" x="8" y="16"><path d="M22 0H0V21" fill="none" stroke="var(--showcase-muted)" opacity=".26"/></pattern>
      </defs>
      <rect x="8" y="8" width="484" height="93" fill="url(#plot-grid)"/>
      <path fill="url(#sunset-fill)" d="${path}V101H8Z"/>
      <path d="${path}" stroke="var(--showcase-accent)" stroke-width="3" fill="none" stroke-linejoin="round"/>
      <g fill="var(--showcase-accent)" stroke="var(--showcase-start)" stroke-width="1.5">${points.join('')}</g>
    </svg>
    <div class="star-dates"><time>${date(start)}</time><time>${date(end)}</time></div>
    <small>${history.total === 1 ? 'First star on ' + date(Date.parse(Object.keys(history.days)[0])) : 'Current stars by date added'} · Updated daily</small>`;
}

export function home(apps, categories, history) {
  const picks = ['zed', 'rustdesk', 'typst', 'uv', 'tauri', 'ruff']
    .map(slug => apps.find(app => app.slug === slug)).filter(Boolean);
  const mostStarred = apps.filter(app => app.stars != null).sort((a, b) => b.stars - a.stars);
  const newest = apps.filter(app => app.stable && Number.isFinite(Date.parse(app.releaseDate)))
    .sort((a, b) => Date.parse(b.releaseDate) - Date.parse(a.releaseDate));
  const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
  return `<section class="home-search-intro" aria-labelledby="home-heading">
    <div class="home-search-copy">
      <p class="home-kicker"><span aria-hidden="true"></span> The Rust software registry</p>
      <h1 id="home-heading">Find the tool that fits your workflow.</h1>
      <p>Search by the app you already use, then compare Rust-built tools by platform, features, and fit.</p>
      <form class="home-search-form" action="/explore" role="search" aria-label="Find an alternative">
        <label class="sr" for="hero-search">Search by program</label>
        <button class="home-search-submit" type="submit" aria-label="Show search results">${glass}</button>
        <input id="hero-search" type="search" name="q" maxlength="100" placeholder="Try VS Code, grep, or Postman" autocomplete="off">
        <button class="key" type="button" aria-label="Focus homepage search">/</button>
      </form>
      <div id="suggestions" hidden aria-label="Suggested apps" role="region"></div>
      <div class="home-search-links"><a href="#catalog">Browse ${apps.length} apps →</a><a href="/alternatives">Compare alternatives</a><a class="primary get-windows" href="/install">Download RustySoft for Windows</a></div>
    </div>
    <aside class="finder" aria-labelledby="picks-heading">
      <div class="finder-head"><h2 id="picks-heading">What do you use?</h2><button type="button" hidden id="play-demo">Pause</button></div>
      <div class="programs">${picks.map((app,i) => `<button type="button" aria-pressed="${i===0}">${escape(app.replaces[0] === 'Visual Studio Code' ? 'VS Code' : app.replaces[0])}</button>`).join('')}</div>
      <div class="wire" aria-hidden="true"><i></i></div>
      ${picks.map((app,i) => `<div class="match" ${i ? 'hidden' : ''}>
        <a href="/software/${escape(app.slug)}">${logo(app, false, true)}<strong>${escape(app.name)}</strong><span aria-hidden="true">↗</span></a>
        <p>${escape(app.description)}</p>
        <a href="/explore?q=${encodeURIComponent(app.replaces[0] === 'Visual Studio Code' ? 'vscode' : app.replaces[0])}">All alternatives for ${escape(app.replaces[0])} →</a>
      </div>`).join('')}
      <noscript><a href="/alternatives">Browse all comparisons</a></noscript>
    </aside>
  </section>
  <section class="home-signal" aria-label="Registry snapshot">
    <div><strong>${apps.length}</strong><span>apps indexed</span></div>
    <div><strong>${categories.length}</strong><span>workflow categories</span></div>
    <div><strong>3</strong><span>desktop platforms</span></div>
    <p>Open-source discovery with direct links to the publishers.</p>
  </section>
  <div class="home-rankings">
    ${homeRanking('Most starred tools', mostStarred, app => app.categoryName, 'stars')}
    ${homeRanking('New releases', newest, app => `${app.stable} · ${dateFormat.format(new Date(app.releaseDate))}`, 'releases')}
  </div>
  <section id="catalog">${catalogPage(apps, categories, false, true)}</section>
  <section id="community" aria-labelledby="community-title">
    <div class="support-copy">
      <h2 id="community-title">Help others find RustySoft.</h2>
      <p>Found a useful tool? Give RustySoft a star or suggest an app for the catalog.</p>
      <a class="support-star" href="https://github.com/n1s4t/Rustysoft">${icon(faGithub)} Star on GitHub <span id="support-count">${history ? '★ ' + history.total : ''}</span></a>
      <div class="support-links"><a href="https://github.com/n1s4t/Rustysoft/issues/new?template=tool.yml">Suggest an app ↗</a><a href="/api/catalog.json">Catalog API</a><a href="/llms.txt">AI guide</a></div>
    </div>
    <div class="star-chart">${starChart(history)}</div>
  </section>`;
}

export function agentsPage(apps) {
  const matches = apps.filter(app => {
    const text = [app.name, app.description, ...(app.tags || []), ...(app.catalogKeywords || [])].join(' ').toLowerCase();
    return /agent|mcp|llm|model|claude|codex|copilot|cursor/.test(text);
  });
  const featured = [...matches].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0)).slice(0, 12);
  return `<section class="agents-hero">
    <div><p class="intro-note"><span aria-hidden="true"></span> Tools for the agent era</p><h1>Give your agents<br>better surroundings.</h1><p>Discover MCP servers, coding agents, context tools and local infrastructure that keep your work moving.</p><div class="agent-actions"><a class="primary" href="/explore?q=agent">Explore agent tools <span aria-hidden="true">&rarr;</span></a><a class="secondary" href="/explore?sort=stars">View most starred</a></div></div>
    <div class="agent-orbit" aria-label="Animated agent network" role="img"><span class="orbit-ring ring-one"></span><span class="orbit-ring ring-two"></span><span class="orbit-core">R</span><span class="orbit-node node-one">MCP</span><span class="orbit-node node-two">LLM</span><span class="orbit-node node-three">CLI</span><span class="orbit-node node-four">WEB</span></div>
  </section>
  <section class="agent-strip"><span><strong>${matches.length}</strong> agent-friendly tools</span><span><strong>MCP</strong> servers and clients</span><span><strong>Local-first</strong> workflows</span><span><strong>Open source</strong> by default</span></section>
  <section class="section agent-catalog"><div class="section-head"><div><h2>Useful companions</h2><p>Picked from the catalog by agent, model, and MCP signals.</p></div><a class="text-link" href="/explore?q=agent">See all matches &#8594;</a></div>${cards(featured)}</section>`;
}

const options = (values, format = value => [value, value]) => values.map(value => {
  const [key, label] = format(value);
  return `<option value="${escape(key)}">${escape(label)}</option>`;
}).join('');

function legacyExplore(apps, categories, saved = false) {
  const licenses = [...new Set(apps.map(app => app.license).filter(Boolean))].sort();
  return `<section class="page-intro"><h1>${saved ? 'Saved apps' : 'Explore software'}</h1><p>${saved ? 'Your bookmarks are stored in this browser.' : 'Find tools by category, platform, or license.'}</p></section>
  <form id="filters" class="filters" role="search" action="${saved ? '/saved' : '/explore'}">
    ${searchBox()}<div class="filter-row">
      <label>Category<select name="category"><option value="">All categories</option>${options(categories, category => [category.slug, category.name])}</select></label>
      <label>Platform<select name="platform"><option value="">All platforms</option>${options(['Windows','macOS','Linux','Android','iOS'])}</select></label>
      <label>License<select name="license"><option value="">All licenses</option>${options(licenses)}</select></label>
      <label>Sort by<select name="sort"><option value="az">Name A–Z</option><option value="stars">GitHub stars</option><option value="recent">Recently updated</option></select></label>
      <button type="button" class="secondary" id="clear-filters">Clear filters</button>
    </div>
  </form>
  <p id="result-status" class="result-status" aria-live="polite">${saved ? 'Loading saved apps…' : apps.length + ' applications'}</p>
  <div id="results" aria-busy="false">${cards(saved ? [] : apps.slice(0, 9))}</div>
  ${saved ? '<a hidden id="find-apps" class="primary" href="/explore">Explore software →</a><noscript>Enable JavaScript to view saved apps.</noscript>' : ''}
  <a id="fallback" class="text-link" href="/categories">Browse the full catalog by category &rarr;</a>
  <button id="more-results" class="secondary more" type="button" hidden>Load more</button>`;
}

function catalogPage(apps, categories, saved = false, homepage = false) {
  const features = [...new Set(apps.flatMap(app => [...(app.tags || []), ...(app.catalogKeywords || [])]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const platforms = [['', 'All platforms', '⊙'], ['Windows', 'Windows', icon(faWindows)], ['macOS', 'macOS', icon(faApple)], ['Linux', 'Linux', icon(faLinux)]];
  const title = saved ? escape('Saved apps') : 'Explore Rust software';
  const intro = saved ? 'Your saved tools, kept in this browser.' : 'Choose an app type, then narrow the results by platform or category.';
  const headingTag = homepage ? 'h2' : 'h1';
  return `<section class="catalog-intro"><${headingTag}>${title}</${headingTag}><p>${escape(intro)}</p></section>
  <form id="filters" class="catalog-filters" role="search" action="${saved ? '/saved' : '/explore'}">
    <div class="browse-row">
      <div class="browse-group" role="group" aria-label="App type">
        <input type="hidden" name="kind" value="">
        <button type="button" data-kind="" aria-pressed="true"><span aria-hidden="true">▦</span>All apps</button>
        <button type="button" data-kind="Desktop" aria-pressed="false"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M7 21h10"/></svg>Desktop apps</button>
        <button type="button" data-kind="Terminal" aria-pressed="false"><span aria-hidden="true">›_</span>Terminal tools</button>
      </div>
      <div class="browse-group" role="group" aria-label="Quick sorting">
        <button type="button" data-order="releases" aria-pressed="false"><span aria-hidden="true">✦</span>New releases</button>
        <button type="button" data-order="stars" aria-pressed="false"><span aria-hidden="true">★</span>Most starred</button>
      </div>
    </div>
    <div class="catalog-toolbar">${searchBox()}
    <div class="platform-segment" role="group" aria-label="Platform">${platforms.map(([value, label, icon]) => `<button type="button" class="platform-choice" data-platform-choice="${value}" aria-pressed="${!value}"><span aria-hidden="true">${icon}</span>${label}</button>`).join('')}</div>
    <input class="state-input" type="hidden" name="platform" value="">
    <label class="compact-filter">Feature<select name="feature"><option value="">All features</option>${options(features)}</select></label>
    <label class="compact-filter">Sort<select name="sort"><option value="suggested">Suggested</option><option value="releases">New releases</option><option value="az">Name</option><option value="stars">Stars</option><option value="recent">Recently updated</option></select></label>
    <button type="button" class="secondary clear-filter" id="clear-filters">Clear</button></div>
    <input class="state-input" type="hidden" name="category" value=""><input class="state-input" type="hidden" name="license" value="">
    <div class="catalog-categories" aria-label="Filter by category"><button type="button" class="category-choice" data-category-choice="" aria-pressed="true">All categories <span>${apps.length}</span></button>${categories.map(c => `<button type="button" class="category-choice" data-category-choice="${escape(c.slug)}" data-tone="${categoryArt[c.slug]?.[1] || 'blue'}" aria-pressed="false">${escape(c.name)} <span>${c.count}</span></button>`).join('')}</div>
  </form><p id="result-status" class="result-status" aria-live="polite">${saved ? 'Loading saved apps…' : `Showing ${Math.min(24, apps.length)} of ${apps.length} applications`}</p>
  <div id="results" aria-busy="false">${cards(saved ? [] : apps.slice(0, 24))}</div>${saved ? '<a hidden id="find-apps" class="primary" href="/explore">Explore software →</a><noscript>Enable JavaScript to view saved apps.</noscript>' : ''}
  <a id="fallback" class="text-link" href="/categories">Browse the full catalog by category →</a><button id="more-results" class="secondary more" type="button" hidden>Load more</button>`;
}

export function explore(apps, categories, saved = false) {
  return catalogPage(apps, categories, saved);
}

export function categoryPage(category, apps) {
  return `<div class="page-intro"><a class="back" href="/categories">← All categories</a><h1>${escape(category.name)}</h1><p>${apps.length} ${apps.length === 1 ? 'application' : 'applications'}</p><a class="secondary" href="/install">Download RustySoft for Windows</a></div>${cards(apps)}`;
}

const dateLabel = value => value ? new Date(value).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
}) : '';

function metadata(app) {
  const website = app.website !== app.source ? app.website : null;
  const languages = app.rust != null ? `Rust · ${app.rust}% of the code` : app.githubLanguage;
  const rows = [
    ['Source code', 'github.com/' + app.repo, app.source],
    ['Website', website?.replace(/^https:\/\//, '').replace(/\/$/, ''), website],
    ['Latest version', app.stable, app.releaseUrl],
    ['License', app.license],
    ['GitHub stars', app.stars == null ? null : starCount(app, true), app.stars == null ? null : app.source + '/stargazers'],
    ['Language', languages],
    ['Released', dateLabel(app.releaseDate)],
    ['Last activity', dateLabel(app.activity)],
    ['Works on', app.platforms.join(', ')],
    ['Processors', [...new Set(app.builds.map(build => build.cpu))].join(', ')],
    ['Package managers', app.installers.map(item => item.name).join(', ')],
    ['Project type', app.kind],
    ['Rust code', app.rust != null ? `${app.rust}%` : null]
  ];
  return `<aside class="panel facts"><h2>App details</h2><dl>${rows.map(([label, value, href]) =>
    `<div><dt>${label}</dt><dd>${!value ? '<span class="unknown">Unverified</span>' :
      href ? `<a href="${escape(href)}">${escape(value)}</a>` : escape(value)}</dd></div>`).join('')}</dl>
    <div class="provenance"><a href="${escape(app.registrySource)}">Catalog source &#8599;</a>
    <small>Checked ${dateLabel(app.verifiedAt)}${app.status === 'stale' ? ' &middot; Refresh failed' : ''}</small></div></aside>`;
}

function releaseSourceRows(app) {
  const assets = app.releaseAssets || [];
  const builds = app.builds || [];
  const linked = assets.length ? assets.filter(asset => builds.some(build => build.name === asset.name)) : builds;
  if (!linked.length) return '<p class="empty-note">No individual release files are in this catalog snapshot. Check the latest publisher release below.</p>';
  return `<div class="source-table" role="table" aria-label="Official release files"><div class="source-row source-head" role="row"><span>Download file</span><span>Platform</span><span>Processor</span><span>Checksum</span></div>${linked.map(asset => {
    const build = builds.find(item => item.name === asset.name);
    return `<div class="source-row" role="row"><a href="${escape(asset.url)}" data-os="${escape(build.os)}" data-cpu="${escape(build.cpu)}" rel="noreferrer">${escape(asset.name)}</a><span>${escape(build.os)}</span><span>${escape(build.cpu)}</span><span>${asset.digest ? 'Publisher digest listed · not independently verified' : 'Not listed'}</span></div>`;
  }).join('')}</div>`;
}

function featureRows(app) {
  const features = app.catalogFeatures?.length ? app.catalogFeatures : [];
  if (features.length) return `<div class="feature-rows">${features.map(feature => {
    const name = typeof feature === 'string' ? feature : feature.name;
    const explanation = typeof feature === 'string' ? 'Documented in the project catalog and upstream documentation.' : (feature.description || feature.state || 'Documented by the project.');
    const limit = typeof feature === 'object' && feature.platforms?.length ? ` Platform limits: ${feature.platforms.join(', ')}.` : '';
    return `<div class="feature-row"><strong>${escape(name)}</strong><p>${escape(explanation + limit)} <a href="${escape(app.source)}#readme">Source &#8599;</a></p></div>`;
  }).join('')}</div>`;
  const keywords = (app.catalogKeywords || []).filter(Boolean).slice(0, 8);
  if (keywords.length) return `<div class="feature-fallback"><strong>Catalog capability tags</strong><p>${keywords.map(keyword => `<span class="tag">${escape(keyword)}</span>`).join(' ')}</p><small>These tags come from the catalog record; confirm the current feature set in the project documentation.</small></div><a class="text-link" href="${escape(app.source)}#readme">Open project README &#8599;</a>`;
  return `<div class="feature-fallback"><strong>Catalog summary</strong><p>${escape(app.description)}</p><small>No separate feature bullets are published in the catalog for this tool. Confirm capabilities in the project documentation.</small></div><a class="text-link" href="${escape(app.source)}#readme">Open project README &#8599;</a>`;
}

function comparison(app, [original,,use,notes]) {
  const relation = app.relations[original] || (original === 'Visual Studio Code' ? app.relations['VS Code'] : null);
  const label = { direct: 'Direct replacement', partial: 'Partial alternative' }[relation] || 'Similar functionality';
  const difference = use !== 'Listed by Rustyard' ? notes :
    app.slug === 'atuin' ? 'Atuin adds a searchable database to your shell history. Your shell still handles the commands.' :
    relation === 'direct' ? 'Rustyard lists the same core workflow. Check file formats and settings before switching.' :
    'The tools overlap on this task. Check the project documentation for the features your workflow requires.';
  return `<div class="comparison"><h3>${escape(original)} <span class="tag">${label}</span></h3><p>${escape(difference)}</p></div>`;
}

// Match only command shapes the Windows companion accepts; never evaluate catalog text.
export function windowsCliPackage(app) {
  if (!app.platforms.includes('Windows') || app.repositoryUnavailable || app.unofficial || app.reportedAdvisories) return null;
  const id = '[A-Za-z0-9][A-Za-z0-9._-]{0,127}';
  const patterns = [
    new RegExp('^winget install -e --id (' + id + ')$', 'i'),
    new RegExp('^winget install --id=(' + id + ') -e$', 'i'),
    new RegExp('^winget install (' + id + ')$', 'i')
  ];
  const ids = new Set(app.installers.filter(item => item.name.toLowerCase() === 'winget')
    .flatMap(item => patterns.map(pattern => pattern.exec(item.command)?.[1]).filter(Boolean)));
  return ids.size === 1 ? [...ids][0] : null;
}

function copyCommand(name, command) {
  return `<div class="command"><strong>${escape(name)}</strong><div><code>${escape(command)}</code><button type="button" class="secondary copy" aria-label="Copy ${escape(name)} command">Copy</button></div></div>`;
}

export function windowsInstallList(apps) {
  const supported = apps.filter(app => windowsCliPackage(app) && /^[a-z0-9][a-z0-9-]{0,99}$/.test(app.slug))
    .sort((a,b) => a.name.localeCompare(b.name, 'en'));
  return `<div class="windows-download">
    <section class="download-hero">
      <div class="windows-mark">${icon(faWindows)}</div>
      <h1>RustySoft for Windows</h1>
      <p>Find and install Rust apps from your terminal with the RustySoft command-line companion.</p>
      <a class="primary" href="/install.ps1" download="install.ps1">Download for Windows</a>
      <small>PowerShell installer (.ps1) · Windows 10 or 11 · Requires WinGet for apps</small>
      <div id="download-note" role="status"></div>
    </section>
    <section class="panel">
      <h2>How to install</h2>
      <ol><li>Save <code>install.ps1</code> and review it in a text editor.</li>
      <li>If you trust the script, right-click it and choose <strong>Run with PowerShell</strong>.</li>
      <li>Open a new terminal to use RustySoft.</li></ol>
      <details><summary>Manual setup and removal</summary>
        <p>The installer adds RustySoft to your user PATH. If scripts are blocked, follow your organization’s policy or <a href="/explore?platform=Windows">browse Windows apps</a>.</p>
        <p>Only use this shortcut if you trust the installer. It runs the downloaded script immediately.</p>
        ${copyCommand('RustySoft install', 'irm https://rustysoft.vercel.app/install.ps1 | iex')}
        <p>The installer checks the <a href="/rustysoft.ps1">companion script</a> against its <a href="/rustysoft.ps1.sha256">SHA-256 digest</a>. This is not a digital signature.</p>
        <p>Run the installer again to update. Use <code>rustysoft self-uninstall</code> to remove the companion and keep installed apps.</p>
      </details>
    </section>
    <section class="panel" id="supported-apps">
      <h2>Install a Windows app</h2>
      <p>Already have RustySoft? Choose from ${supported.length} apps to see one install command.</p>
      <div id="app-picker" hidden>
        <label for="windows-app">Choose software</label>
        <select id="windows-app"><option value="">Select an app</option>${supported.map(app => `<option value="${escape(app.slug)}">${escape(app.name)}</option>`).join('')}</select>
        <div id="install-choice" hidden aria-live="polite">
          ${copyCommand('Windows app', '')}
          <a class="text-link" id="app-details">View publisher downloads</a>
        </div>
      </div>
      <a class="text-link" href="/explore?platform=Windows">Browse all Windows apps</a>
      <script type="module" src="/windows-picker.js"></script>
    </section>
  </div>`;
}

export function detail(app, related, replacements) {
  if (app.repositoryUnavailable) {
    return `<section class="page-intro"><a href="/explore">← Explore apps</a>
      <h1>${escape(app.name)}</h1><p>${escape(app.description)}</p>
      <h2>Repository unavailable</h2>
      <p>The listed repository at ${escape(app.source)} is no longer publicly accessible. We can’t confirm an official download.</p>
      <a class="text-link" href="${escape(app.registrySource)}">Catalog source ↗</a>
      <a class="text-link" href="https://github.com/n1s4t/Rustysoft/issues/new">Report an updated link ↗</a>
    </section>`;
  }
  const systems = app.platforms.join(', ');
  const terminal = app.kind === 'Terminal';
  const downloadSource = app.releaseUrl || (app.website !== app.source ? app.website : app.source);
  const downloadLabel = app.releaseUrl ? 'official GitHub release' : app.website !== app.source ? app.website.replace(/^https:\/\//, '').replace(/\/$/, '') : app.repo;
  const releasePage = app.releaseUrl || `${app.source}/releases`;
  const features = app.catalogFeatures?.length
    ? app.catalogFeatures.map(feature => typeof feature === 'string' ? feature : `${feature.name}${feature.state ? ` · ${feature.state}` : ''}`)
    : app.slug === 'atuin' ? ['Search past commands across sessions', 'Keep history locally or opt into synchronization', 'Integrate history search with your shell'] : [];
  const builds = app.builds.map(build => `<a class="binary" data-os="${build.os}" data-cpu="${build.cpu}" href="${escape(build.url)}" title="${escape(build.name)}">
    <strong>${build.os} ${build.cpu}</strong><small>${escape(build.format)} &middot; ${(build.size / 1048576).toFixed(1)} MiB &#8599;</small><small class="filename">${escape(build.name)}</small></a>`).join('');
  return `<div class="software">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/explore">Apps</a> / <a href="/categories/${app.category}">${escape(app.categoryName)}</a> / <span aria-current="page">${escape(app.name)}</span></nav>
    <div class="product-grid">
      <div class="product-main">
        <header class="product">
          <div class="product-head">${logo(app,true)}<div><h1>${escape(app.name)}</h1><p>${escape(app.description)}</p></div>${saveButton(app,true)}</div>
          ${app.unofficial ? `<p>Unofficial client for ${escape(app.unofficial)}.</p>` : ''}
          ${app.reportedAdvisories ? `<p><a class="text-link" href="${escape(app.registrySource)}">Rustyard flagged dependency advisories ↗</a>. Check the affected versions against the current release before installing.</p>` : ''}
          <div class="metrics"><a href="/categories/${app.category}">${escape(app.categoryName)}</a>
          ${app.stars != null ? `<a href="${escape(app.source)}/stargazers"><b>&#9733;</b> ${starCount(app)} GitHub stars</a>` : ''}
          ${systems ? `<span>${escape(systems)}</span>` : ''}
          ${app.activity || app.releaseDate ? `<span>${app.activity ? 'Updated' : 'Released'} ${dateLabel(app.activity || app.releaseDate)}</span>` : ''}</div>
        </header>
        <section class="panel downloads"><h2>Download and install</h2>
          <p class="download-origin">Official downloads come from <a href="${escape(downloadSource)}" rel="noreferrer">${escape(downloadLabel)}</a>. RustySoft does not host binaries.</p>
          <div id="device" hidden data-project="${escape(app.repo)}" data-id="${escape(app.slug)}" data-release="${escape(app.releaseUrl)}">
            <label>Platform<select id="device-platform"><option value="">Choose a platform</option>${options(app.platforms)}</select></label>
            <a hidden class="primary" id="device-download"><span class="download-label"></span><span class="download-glyph" aria-hidden="true"></span></a>
            <button hidden type="button" class="secondary" id="check-download">Check GitHub releases</button>
            <a hidden class="secondary" id="device-guide" href="${escape(app.guide)}">View setup instructions &#8599;</a>
            <a class="secondary" href="${escape(app.source)}">GitHub &#8599;</a>
            <a class="secondary" href="${escape(releasePage)}">Official releases &#8599;</a>
            <span id="device-status" role="status"></span>
          </div>
          <script type="module" src="/device.js"></script>
          ${builds ? `<details class="files"><summary>Publisher builds &middot; ${escape(app.previousVersion ? 'Earlier release ' + app.previousVersion : app.stable)}</summary>
            <div id="builds" class="binaries">${builds}</div></details>` : ''}
          ${app.releaseUrl ? `<a class="text-link" href="${escape(app.releaseUrl)}">Official release &#8599;</a>` : ''}
          ${app.installers.length ? `<details class="quick-install"><summary>Installation commands</summary><p>Copy a command for your system. Review publisher instructions and use a package manager you trust.</p>
            ${app.installers.map(({name,command}) => copyCommand(name,command)).join('')}
            ${windowsCliPackage(app) ? `<h3>Install using RustySoft for Windows</h3><p><a href="/install">Get the RustySoft companion</a> first, then run:</p>${copyCommand('RustySoft', 'rustysoft install ' + app.slug)}` : ''}</details>` : ''}
        </section>
        <section class="panel sources"><h2>Where the download comes from</h2>
          <p>Available files link directly to the publisher's GitHub release, with the operating system and processor identified from the filename. RustySoft does not host or independently verify the files.</p>
          <div id="direct-downloads">${releaseSourceRows(app)}</div>
          <div class="source-actions"><button type="button" class="secondary" id="refresh-downloads" data-project="${escape(app.repo)}">Check latest GitHub release</button>
          <a class="text-link" href="${escape(releasePage)}">Browse publisher releases &#8599;</a>
          <a class="text-link" href="${escape(app.guide)}">Installation instructions &#8599;</a></div>
          <p id="download-source-status" role="status"></p>
          <script type="module" src="/direct-downloads.js"></script>
        </section>
        ${replacements.length ? `<section class="panel"><h2>Replaces</h2>${replacements.map(row => comparison(app,row)).join('')}</section>` : ''}
        <section class="panel overview"><h2>Features</h2>
          <p>${escape(app.description)}${terminal ? ' It runs in a terminal. Open your preferred shell to use it after installation.' : ''}</p>
          ${featureRows(app)}
          <h3>System requirements</h3><p>${systems ? 'Listed systems include ' + escape(systems) + '.' : 'Platform support is unverified.'} Check the publisher instructions for minimum versions and dependencies.</p>
          ${app.catalogKeywords?.length ? `<h3>Keywords</h3><div class="keyword-list">${app.catalogKeywords.slice(0, 12).map(keyword => `<span>${escape(keyword)}</span>`).join('')}</div>` : ''}
        </section>
        <section class="panel install"><h2>Installation</h2>
          <p>${app.slug === 'atuin' ? 'Install Atuin, configure the shell integration, then restart your terminal.' : 'Follow the publisher instructions for your operating system.'}</p>
          <a class="primary" href="${escape(app.guide)}">${app.guide.endsWith('#readme') ? 'Project README' : 'Installation guide'} &#8599;</a>

        </section>
        <section class="panel faq"><h2>Support and FAQ</h2>
          ${(app.funding || []).filter(item => item?.url).length ? `<p>Official funding links documented by the project:</p><div class="support-links">${app.funding.filter(item => item?.url).map(item => `<a class="secondary" href="${escape(item.url)}" rel="noreferrer">${escape(item.platform || 'Project funding')} &#8599;</a>`).join('')}</div>` : ''}
          <details><summary>Which version should I install?</summary><p>${app.stable ? 'The catalog lists ' + escape(app.stable) + '. ' : ''}Choose a stable build that matches your operating system and processor. Confirm compatibility in the <a href="${escape(app.guide)}">project instructions</a>.</p></details>
          <details><summary>Where can I report a problem?</summary><p>Check the support and contribution instructions in <a href="${escape(app.source)}#readme">${escape(app.repo)}</a>.</p></details>
        </section>
      </div>
      ${metadata(app)}
    </div>
    ${related.length ? `<section class="section">${heading('Related software','Tools in the same category.')}${cards(related)}</section>` : ''}
  </div>`;
}

export function alternativePage(alternatives, apps) {
  const bySlug = new Map(apps.map(app => [app.slug, app]));
  return `<div class="page-intro"><h1>Software alternatives</h1><p>Find a new tool for a workflow you already know.</p>
    ${searchBox('alternative-search')}
    <div id="alternative-count" class="result-status" aria-live="polite">${alternatives.length} comparisons</div>
  </div>
  <div class="alt-grid comparisons">${alternatives.map(([original, slug, use, notes]) => {
    const app = bySlug.get(slug);
    return `<article class="alt"><a href="/software/${slug}"><span class="original">${escape(original)} <span aria-hidden="true">→</span></span>
      <div class="alt-product">${logo(app)}<h2>${escape(app.name)}</h2></div>
      <p>${escape(notes)}</p><small>${escape(use)}</small></a></article>`;
  }).join('')}</div>`;
}

export const simplePage = (title, body) => `<section class="page-intro prose"><h1>${escape(title)}</h1>${body}</section>`;

