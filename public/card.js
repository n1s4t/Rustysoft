export const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

export const categoryArt = {
  system: ['⚙', 'blue'], terminal: ['›_', 'green'], development: ['{ }', 'violet'],
  productivity: ['✓', 'pink'], data: ['▥', 'blue'], server: ['≡', 'green'], social: ['@', 'violet'],
  editors: ['‹/›', 'violet'], terminals: ['›_', 'blue'], 'search-files': ['⌕', 'green'],
  'shell-tools': ['⌘', 'pink'], 'developer-tools': ['⬡', 'blue'], 'remote-access': ['↗', 'violet']
};

export function saveButton(app, showLabel = false) {
  return `<button hidden type="button" class="bookmark" data-save="${escape(app.slug)}" aria-label="Save ${escape(app.name)}" aria-pressed="false">
    <svg width="19" height="21" viewBox="0 0 20 22" aria-hidden="true"><path d="M4 3Q4 2 5 2H15Q16 2 16 3V19L10 15L4 19Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
    ${showLabel ? '<span>Save</span>' : ''}
  </button>`;
}

export function logo(app, large = false, eager = large) {
  const tint = categoryArt[app.category]?.[1] || 'blue';
  const image = app.logo ? `<img alt="" width="40" height="40" decoding="async" loading="${eager ? 'eager' : 'lazy'}" referrerpolicy="no-referrer" src="${escape(app.logo)}">` : '';
  return `<span class="app-mark ${tint} ${large ? 'detail-mark' : ''}" aria-hidden="true">${escape(app.mark)}${image}</span>`;
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
export function starCount(app, full = false) {
  if (app.stars == null) return '';
  const number = full && !app.approximate ? app.stars.toLocaleString('en-US') : compact.format(app.stars);
  return `${app.approximate ? '≈' : ''}${number}`;
}

export function card(app) {
  return `<article class="card" data-tone="${['blue','pink','green','violet'][app.slug.charCodeAt(0) % 4]}"><a class="card-link" href="/software/${escape(app.slug)}">
    <div class="card-top">${logo(app)}<div><h3>${escape(app.name)}</h3><small>${escape(app.categoryName)}</small></div></div>
    ${app.stable && Number.isFinite(Date.parse(app.releaseDate)) ? `<small class="release-stamp">${escape(app.stable)} · ${escape(new Date(app.releaseDate).toISOString().slice(0,10))}</small>` : ''}
    <p>${escape(app.description)}</p>
    ${app.replaces?.length ? `<div class="replacement">Alternative to <strong>${escape(app.replaces[0])}</strong></div>` : ''}
    <div class="card-meta">${app.stars == null ? '' : `<span class="stars" title="${starCount(app,true)} GitHub stars"><b aria-hidden="true">★</b> ${starCount(app)}</span>`}${app.githubLanguage ? `<span class="tech" title="GitHub repository primary language"><i></i>${escape(app.githubLanguage)}</span>` : ''}
    <span class="platforms">${app.platforms.map(escape).join(' · ')}</span></div>
  </a>${app.repositoryUnavailable ? '<span class="github-star">Repository unavailable</span>' : app.repo ? `<a class="github-star" href="https://github.com/${escape(app.repo)}" target="_blank" rel="noopener noreferrer" aria-label="Star ${escape(app.name)} on GitHub (opens a new tab)"><span aria-hidden="true">☆</span> Star on GitHub <span aria-hidden="true">↗</span></a>` : ''}${saveButton(app)}</article>`;
}

