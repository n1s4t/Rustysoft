import { inject } from '/vercel-analytics.js';
inject({ mode: 'production' });

const root = document.documentElement;
function discardFailedImage(image) {
  if (image.matches('.app-mark img')) image.remove();
}
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) discardFailedImage(event.target);
}, true);
for (const image of document.images) {
  if (image.complete && !image.naturalWidth) discardFailedImage(image);
}

for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    const code = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = document.execCommand('copy') ? 'Copied' : 'Selected';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 1800);
  });
}
const theme = document.querySelector('.theme');
function updateThemeButton() {
  const light = root.dataset.theme === 'light';
  theme.textContent = light ? '\u263E' : '\u263C';
  theme.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
}
updateThemeButton();
let switchingTheme = false;
theme.addEventListener('click', async () => {
  if (switchingTheme) return;
  const change = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem('rustysoft-theme', root.dataset.theme);
  } catch {
    // Theme stays active for the current page.
  }
  updateThemeButton();
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); return; }
  switchingTheme = true;
  const box = theme.getBoundingClientRect();
  const x = box.left + box.width / 2, y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
  try {
    const transition = document.startViewTransition(change);
    await transition.ready;
    const animation = root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]}, {duration:600,easing:'cubic-bezier(.65,0,.35,1)',pseudoElement:'::view-transition-new(root)',fill:'both'});
    await animation.finished;
    await transition.finished;
  } catch { /* The theme remains usable if animation is unavailable. */ }
  finally { switchingTheme = false; }
});

const searchInput = document.querySelector('main input[type="search"]');
for (const key of document.querySelectorAll('.key')) {
  key.addEventListener('click', () => key.closest('form, .searchbox')?.querySelector('input[type="search"]')?.focus());
}
document.addEventListener('keydown', event => {
  const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
  if (!shortcut && (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey ||
      event.target.closest('input, textarea, select, [contenteditable]'))) return;
  event.preventDefault();
  if (searchInput) searchInput.focus();
  else location.assign('/explore#catalog-search');
});

const prefix = 'rustysoft-saved:';
const saveError = document.querySelector('#save-error');
const findApps = document.querySelector('#find-apps');
let refreshList;

function isSaved(slug) {
  try {
    return localStorage.getItem(prefix + slug) === '1';
  } catch {
    saveError.textContent = 'Enable site storage to use bookmarks.';
    return false;
  }
}

function updateBookmarks() {
  for (const button of document.querySelectorAll('[data-save]')) {
    const saved = isSaved(button.dataset.save);
    button.hidden = false;
    button.setAttribute('aria-pressed', String(saved));
    button.title = saved ? 'Remove from saved apps' : 'Save app';
    const label = button.querySelector('span');
    if (label) label.textContent = saved ? 'Saved' : 'Save';
  }
}

function refreshBookmarks() {
  if (findApps && refreshList) refreshList();
  else updateBookmarks();
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-save]');
  if (!button) return;
  const slug = button.dataset.save;
  const index = [...document.querySelectorAll('[data-save]')].indexOf(button);
  try {
    if (isSaved(slug)) localStorage.removeItem(prefix + slug);
    else localStorage.setItem(prefix + slug, '1');
    saveError.textContent = '';
  } catch {
    saveError.textContent = 'Could not update bookmarks. Check browser storage settings.';
    return;
  }
  refreshBookmarks();
  if (findApps && !button.isConnected) {
    const remaining = document.querySelectorAll('[data-save]');
    (remaining[index] ?? remaining[index - 1] ?? (findApps.hidden ? searchInput : findApps)).focus();
  }
});
window.addEventListener('storage', event => {
  if (event.key === null || event.key.startsWith(prefix)) refreshBookmarks();
});
window.addEventListener('pageshow', refreshBookmarks);
updateBookmarks();

const header = document.querySelector('.header');
const pin = () => header.classList.toggle('pinned', scrollY > 16);
pin();
addEventListener('scroll', pin, { passive: true });

async function showStars() {
  try {
    const cached = JSON.parse(sessionStorage.getItem('repo-count'));
    let count = cached?.count;
    if (!cached || Date.now() - cached.time > 900000) {
      const response = await fetch('https://api.github.com/repos/n1s4t/Rustysoft', { referrerPolicy: 'no-referrer' });
      if (!response.ok) return;
      count = (await response.json()).stargazers_count;
      sessionStorage.setItem('repo-count', JSON.stringify({ count, time: Date.now() }));
    }
    if (!Number.isInteger(count)) return;
    const label = document.querySelector('#repo-stars');
    label.textContent = new Intl.NumberFormat('en', { notation: 'compact' }).format(count);
    document.querySelector('#footer-stars').textContent = '★ ' + label.textContent;
    const supportCount = document.querySelector('#support-count');
    if (supportCount) supportCount.textContent = '★ ' + label.textContent;
    label.parentElement.setAttribute('aria-label', 'RustySoft on GitHub, ' + count + ' stars (opens a new tab)');
  } catch { /* The repository link remains usable offline. */ }
}
showStars();

const train = document.querySelector('.express');
const trainButton = document.querySelector('#train-motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let trainInView = !('IntersectionObserver' in window);
let trainEnabled = !reducedMotion.matches;
function setTrain(moving) {
  trainEnabled = moving;
  train.classList.toggle('moving', moving && trainInView);
  trainButton.textContent = moving ? 'Pause train' : 'Play train';
}
trainButton.hidden = false;
trainButton.onclick = () => setTrain(!trainEnabled);
setTrain(trainEnabled);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    trainInView = entry.isIntersecting;
    setTrain(trainEnabled);
  }).observe(document.querySelector('.valley'));
}
reducedMotion.addEventListener('change', () => setTrain(!reducedMotion.matches));

const finder = document.querySelector('.finder');
if (finder) {
  const programs = [...finder.querySelectorAll('.programs button')];
  const matches = finder.querySelectorAll('.match');
  const toggle = finder.querySelector('#play-demo');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, timer;
  function select(index) {
    current = index;
    programs.forEach((button, i) => {
      button.setAttribute('aria-pressed', i === current);
      matches[i].hidden = i !== current;
    });
  }
  function play(enabled) {
    clearInterval(timer);
    finder.classList.toggle('playing', enabled);
    toggle.textContent = enabled ? 'Pause' : 'Play';
    if (enabled) timer = setInterval(() => {
      if (!document.hidden) select((current + 1) % programs.length);
    }, 4500);
  }
  toggle.hidden = false;
  toggle.onclick = () => play(!finder.classList.contains('playing'));
  programs.forEach((button, i) => button.onclick = () => { play(false); select(i); });
  finder.addEventListener('focusin', event => { if (event.target !== toggle) play(false); });
  matches.forEach(match => match.addEventListener('pointerenter', () => play(false)));
  motion.addEventListener('change', () => play(false));
  play(!motion.matches);
}

if (searchInput?.id === 'alternative-search') {
  const count = document.querySelector('#alternative-count');
  const normalize = value => value.toLowerCase().replace(/[ .-]/g, '');
  const comparisons = [...document.querySelectorAll('.comparisons article')].map(node => ({
    node, text: normalize(node.innerText)
  }));
  function filterComparisons() {
    const query = normalize(searchInput.value);
    let total = 0;
    for (const { node, text } of comparisons) {
      node.hidden = !text.includes(query);
      if (!node.hidden) total++;
    }
    count.textContent = total ? `${total} comparison${total === 1 ? '' : 's'}` : 'No matches. Try a different app name.';
  }
  searchInput.addEventListener('input', filterComparisons);
  filterComparisons();
}

const filters = document.querySelector('#filters');
if (filters) {
  const status = document.querySelector('#result-status');
  const results = document.querySelector('#results');
  const grid = results.querySelector('.grid');
  const more = document.querySelector('#more-results');
  const cards = new Map([...grid.children].map(card => [card.querySelector('a').pathname.split('/').pop(), card]));
  const fields = new FormData(filters);
  const pageSize = 24;
  let visible = pageSize;
  let timer;
  function syncControlsFromURL() {
    for (const [key, fallback] of fields) {
      const field = filters.elements.namedItem(key);
      if (!field) continue;
      field.value = (new URLSearchParams(location.search).get(key) ?? fallback).slice(0, 100);
    }
    const platform = filters.elements.namedItem('platform').value;
    for (const button of filters.querySelectorAll('[data-platform-choice]')) button.setAttribute('aria-pressed', String(button.dataset.platformChoice === platform));
    const category = filters.elements.namedItem('category').value;
    for (const button of filters.querySelectorAll('[data-category-choice]')) button.setAttribute('aria-pressed', String(button.dataset.categoryChoice === category));
  }
  syncControlsFromURL();
  results.setAttribute('aria-busy', 'true');
  try {
    const [response, { card }, { searchCatalog }] = await Promise.all([
      fetch('/api/search.json'), import('./card.js'), import('./search.js')
    ]);
    if (!response.ok) throw new Error('Catalog unavailable');
    const apps = await response.json();
    const hero = document.querySelector('#hero-search');
    if (hero) {
      const list = document.querySelector('#suggestions');
      const container = hero.closest('.home-search-copy');
      let delay;
      function close() {
        clearTimeout(delay);
        list.hidden = true;
      }
      function suggest() {
        close();
        const q = hero.value.trim();
        if (!q) return;
        delay = setTimeout(() => {
          const matches = searchCatalog(apps, { q });
          const links = matches.slice(0, 4).map(app => {
            const link = document.createElement('a');
            link.href = '/software/' + app.slug;
            link.textContent = app.name;
            const category = document.createElement('small');
            category.textContent = app.categoryName;
            link.append(category);
            return link;
          });
          list.replaceChildren(...links);
          list.hidden = !links.length;
        }, 110);
      }
      hero.addEventListener('input', suggest);
      hero.addEventListener('focus', () => { if (list.hidden) suggest(); });
      container.addEventListener('focusout', event => {
        if (!container.contains(event.relatedTarget)) close();
      });
      container.addEventListener('keydown', event => {
        if (list.hidden) return;
        const items = [hero, ...list.children];
        const index = items.indexOf(event.target);
        if (event.key === 'Escape') { hero.focus(); close(); }
        if (index >= 0 && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
          event.preventDefault();
          items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
        }
      });
      if (document.activeElement === hero) suggest();
    }
    function getCard(app) {
      if (!cards.has(app.slug)) {
        const template = document.createElement('template');
        template.innerHTML = card(app);
        cards.set(app.slug, template.content.firstElementChild);
      }
      return cards.get(app.slug);
    }
    function render() {
      const criteria = Object.fromEntries(new FormData(filters));
      for (const button of filters.querySelectorAll('[data-kind]')) button.setAttribute('aria-pressed', String(button.dataset.kind === criteria.kind));
      for (const button of filters.querySelectorAll('[data-order]')) button.setAttribute('aria-pressed', String(button.dataset.order === criteria.sort));
      grid.classList.toggle('by-release', criteria.sort === 'releases');
      const pool = findApps ? apps.filter(app => isSaved(app.slug)) : apps;
      const candidates = searchCatalog(pool, { ...criteria, category: '' });
      const matched = criteria.category ? candidates.filter(app => app.category === criteria.category) : candidates;
      const counts = new Map();
      for (const app of candidates) counts.set(app.category, (counts.get(app.category) || 0) + 1);
      for (const button of filters.querySelectorAll('[data-category-choice]')) {
        const category = button.dataset.categoryChoice;
        button.querySelector('span').textContent = category ? counts.get(category) || 0 : candidates.length;
      }
      const query = new URLSearchParams();
      for (const [key, value] of Object.entries(criteria)) {
        if (value && !(key === 'sort' && value === 'suggested')) query.set(key, value);
      }
      history.replaceState(history.state, '', location.pathname + (query.size ? '?' + query : '') + location.hash);
      grid.replaceChildren(...matched.slice(0, visible).map(getCard));
      updateBookmarks();
      status.textContent = matched.length ? `Showing ${Math.min(visible, matched.length)} of ${matched.length} ${matched.length === 1 ? 'application' : 'applications'}` : 'No applications match. Try another search or clear your filters.';
      more.hidden = matched.length <= visible;
      if (!more.hidden) more.textContent = `Load more ↓ · ${visible} of ${matched.length} shown`;
      if (findApps) {
        findApps.hidden = pool.length > 0;
        if (!pool.length) status.textContent = 'No saved apps yet. Use the bookmark button on any app to add it here.';
      }
    }
    function resetPage() {
      clearTimeout(timer);
      visible = pageSize;
      render();
    }
    filters.addEventListener('submit', event => { event.preventDefault(); resetPage(); });
    filters.elements.namedItem('q').addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(resetPage, 170);
    });
    filters.querySelectorAll('select').forEach(select => select.addEventListener('change', resetPage));
    filters.querySelectorAll('[data-kind]').forEach(button => button.addEventListener('click', () => {
      filters.elements.namedItem('kind').value = button.dataset.kind;
      resetPage();
    }));
    const sort = filters.elements.namedItem('sort');
    filters.querySelectorAll('[data-order]').forEach(button => button.addEventListener('click', () => {
      sort.value = sort.value === button.dataset.order ? 'suggested' : button.dataset.order;
      resetPage();
    }));
    filters.querySelectorAll('[data-platform-choice]').forEach(button => button.addEventListener('click', () => {
      filters.elements.namedItem('platform').value = button.dataset.platformChoice;
      for (const item of filters.querySelectorAll('[data-platform-choice]')) item.setAttribute('aria-pressed', String(item === button));
      resetPage();
    }));
    filters.querySelectorAll('[data-category-choice]').forEach(button => button.addEventListener('click', () => {
      filters.elements.namedItem('category').value = button.dataset.categoryChoice;
      for (const item of filters.querySelectorAll('[data-category-choice]')) item.setAttribute('aria-pressed', String(item === button));
      resetPage();
    }));
    document.querySelector('#clear-filters').addEventListener('click', () => {
      filters.reset();
      history.replaceState(history.state, '', location.pathname);
      syncControlsFromURL();
      resetPage();
      filters.elements.namedItem('q').focus();
    });
    more.addEventListener('click', () => {
      const oldCount = grid.children.length;
      visible += pageSize;
      render();
      grid.children[oldCount]?.querySelector('a').focus();
    });
    refreshList = render;
    render();
    window.addEventListener('popstate', () => { syncControlsFromURL(); resetPage(); });
    document.querySelector("#fallback").hidden = true;
  } catch {
    status.textContent = 'Interactive filters are temporarily unavailable. Browse by category to see all applications.';
    filters.querySelectorAll('input, select, button').forEach(control => { control.disabled = true; });
  } finally {
    results.setAttribute('aria-busy', 'false');
  }
}

