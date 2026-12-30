import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const base = process.env.RUSTYSOFT_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch(process.env.BROWSER_PATH
  ? { executablePath: process.env.BROWSER_PATH }
  : { channel: 'msedge' });
test.after(() => browser.close());

test('catalog types, release order, shareable filters and footer controls', async () => {
  const { context, page, errors } = await pageWithChecks();
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(base + '/explore');
    await page.locator('#results[aria-busy=false] .card').first().waitFor();
    assert.ok((await page.locator('.header').boundingBox()).height <= 60);
    await page.locator('[data-kind="Desktop"]').click();
    await page.locator('[data-order="releases"]').click();
    const rows = await (await page.request.get(base + '/api/search.json')).json();
    const desktop = rows.filter(app => app.kind === 'Desktop' && app.stable && Number.isFinite(Date.parse(app.releaseDate)));
    assert.ok(desktop.length > 0);
    assert.equal(await page.locator('[data-category-choice=""] span').textContent(), String(desktop.length));
    const newest = Math.max(...desktop.map(app => Date.parse(app.releaseDate)));
    const first = await page.locator('#results .card-link').first().getAttribute('href');
    assert.ok(desktop.some(app => '/software/' + app.slug === first && Date.parse(app.releaseDate) === newest));
    assert.ok(await page.locator('.release-stamp').first().isVisible());
    await page.reload();
    await page.locator('[data-kind="Desktop"][aria-pressed=true]').waitFor();
    assert.equal(await page.locator('select[name=sort]').inputValue(), 'releases');
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    assert.equal(await page.locator('[data-kind=""]').getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Play train' }).click();
    await page.locator('.express.moving').waitFor();
    await page.getByRole('button', { name: 'Pause train' }).click();
    assert.equal(await page.locator('.express.moving').count(), 0);
    await page.getByRole('link', { name: 'Terminal tools', exact: true }).click();
    await page.locator('[data-kind="Terminal"][aria-pressed=true]').waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('sticky navigation, GitHub count, picker, suggestions and app metadata', async () => {
  const { context, page, errors } = await pageWithChecks({ width: 390, height: 844 });
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('https://api.github.com/repos/n1s4t/Rustysoft', route =>
      route.fulfill({ json: { stargazers_count: 123 } }));
    await page.goto(base);
    await page.locator('#repo-stars').getByText('123').waitFor();
    assert.equal(await page.locator('#support-count').innerText(), '★ 123');
    assert.ok(await page.locator('#catalog + #community').isVisible());
    assert.ok(await page.locator('#community .star-chart svg').isVisible());
    assert.ok(await page.locator('#community').evaluate(element =>
      element.getBoundingClientRect().bottom <= document.querySelector('footer').getBoundingClientRect().top));
    assert.equal(await page.locator('#play-demo').innerText(), 'Play');
    await page.getByRole('button', { name: 'TeamViewer' }).click();
    assert.equal(await page.locator('.match:visible strong').innerText(), 'RustDesk');
    await page.locator('#catalog').scrollIntoViewIfNeeded();
    await page.locator('.header.pinned').waitFor();
    assert.equal((await page.locator('.header').boundingBox()).y, 0);
    assert.equal(await page.locator('.platform-choice svg').count(), 3);
    await page.locator('#hero-search').fill('zed');
    await page.locator('#suggestions a').first().waitFor();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForURL(base + '/software/zed');
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert.equal(schema.name, 'Zed');
    assert.equal(schema['@type'], 'SoftwareApplication');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

async function pageWithChecks(viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { context, page, errors };
}

test('desktop navigation, keyboard focus, theme, and catalog detail routes', async () => {
  const { context, page, errors } = await pageWithChecks();
  try {
    const response = await page.goto(base);
    assert.equal(response.status(), 200);
    await page.evaluate(() => localStorage.setItem('rustysoft-theme', 'light'));
    await page.reload();
    assert.match(await page.locator('h1').innerText(), /Find the tool that fits your workflow/i);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').innerText(), 'Skip to content');
    assert.notEqual(await page.locator(':focus').evaluate(element => getComputedStyle(element).outlineStyle), 'none');
    await page.keyboard.press('/');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'hero-search');
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await page.getByRole('link', { name: 'Categories', exact: true }).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.getByRole('link', { name: /Editors/ }).click();
    assert.equal(await page.locator('h1').innerText(), 'Editors');
    await page.locator('.card-link[href="/software/helix"]').click();
    assert.equal(await page.locator('h1').innerText(), 'Helix');
    assert.match(await page.getByRole('link', { name: 'Official release ↗' }).getAttribute('href'), /^https:\/\/github\.com\/helix-editor\/helix\/releases\/tag\//);
    const { apps, categories } = await (await page.request.get(base + '/api/catalog.json')).json();
    for (const app of apps) {
      const detail = await page.request.get(base + '/software/' + app.slug);
      assert.equal(detail.status(), 200, app.slug);
      const html = await detail.text();
      if (app.releaseUrl) assert.ok(html.includes(app.releaseUrl), app.slug);
      assert.ok(html.includes(app.source), app.slug);
      assert.ok(html.includes(app.registrySource), app.slug);
    }
    for (const category of categories) assert.equal((await page.request.get(base + '/categories/' + category.slug)).status(), 200);
    for (const route of ['/explore','/categories','/alternatives','/agents','/about','/terms','/privacy','/robots.txt','/api/health.json']) {
      assert.equal((await page.request.get(base + route)).status(), 200, route);
    }
    assert.equal((await page.request.get(base + '/software/this-does-not-exist')).status(), 404);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('live filters, sorting, query initialization, pagination and API fallback', async () => {
  const { context, page, errors } = await pageWithChecks();
  try {
    await page.goto(base + '/explore?q=regex%20ripgrep');
    await page.getByText('Showing 1 of 1 application', { exact: true }).waitFor();
    await page.locator('[data-category-choice="search-files"]').click();
    await page.locator('[data-platform-choice="Windows"]').click();
    assert.equal(await page.locator('.card h3').innerText(), 'ripgrep');
    await page.getByRole('searchbox').fill('no-such-tool');
    await page.getByText(/No applications match/).waitFor();
    await page.getByRole('button', { name: 'Clear' }).click();
    const total = (await page.request.get(base + '/api/catalog.json')).ok ? (await (await page.request.get(base + '/api/catalog.json')).json()).apps.length : 0;
    await page.getByText(new RegExp(`Showing 24 of ${total} applications`)).waitFor();
    await page.getByRole('combobox', { name: 'Sort', exact: true }).selectOption('stars');
    const rows = await (await page.request.get(base + '/api/search.json')).json();
    const popular = rows.sort((a,b) => b.stars - a.stars)[0];
    assert.equal(await page.locator('.card h3').first().innerText(), popular.name);
    const more = page.getByRole('button', { name: /Load more/ });
    for (const count of [24, 48]) {
      await page.locator('footer').scrollIntoViewIfNeeded();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      assert.equal(await page.locator('.card').count(), count);
      if (count === 24) await more.click();
    }
    await page.getByRole('searchbox').fill('meetily');
    await page.waitForURL(url => url.searchParams.get('q') === 'meetily');
    await page.locator('.card-link[href="/software/meetily"]').waitFor();
    assert.ok(await page.locator('#results .card').count() < 24);
    assert.ok(await page.locator('#more-results').isHidden());
    await page.locator('.card-link[href="/software/meetily"]').click();
    assert.equal(await page.locator('h1').innerText(), 'Meetily');
    await page.route('**/api/search.json', route => route.fulfill({ status: 503 }));
    await page.goto(base + '/explore');
    await page.getByText(/Interactive filters are temporarily unavailable/).waitFor();
    assert.equal(await page.locator('.card').count(), 24);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('catalog search, replacement aliases, category filters and installation links', async () => {
  const { context, page, errors } = await pageWithChecks();
  try {
    await page.goto(base);
    await page.keyboard.press('Control+k');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'hero-search');
    await page.getByRole('searchbox', { name: 'Search software' }).fill('vscode');
    await page.locator('#results .card-link[href="/software/winc"]').waitFor();
    assert.ok(await page.locator('#results .card-link[href="/software/zed"]').isVisible());
    await page.locator('[data-category-choice="editors"]').click();
    await page.getByText('Showing 1 of 1 application', { exact: true }).waitFor();
    await page.locator('.card-link').click();
    assert.equal(page.url(), base + '/software/zed');
    assert.match(await page.locator('.metrics').innerText(), /GitHub stars/);
    assert.equal(await page.locator('.install .primary').getAttribute('href'), 'https://zed.dev/docs/installation');
    await page.getByText('Installation commands', { exact: true }).click();
    assert.match(await page.locator('.command code').first().innerText(), /ZedIndustries.Zed/);
    await page.locator('.copy').first().click();
    await page.getByText(/^(Copied|Selected)$/).waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('alternatives search narrows comparisons and opens the selected project', async () => {
  const { context, page, errors } = await pageWithChecks({ width: 390, height: 844 });
  try {
    await page.goto(base + '/alternatives');
    await page.getByRole('searchbox').fill('teamviewer');
    await page.locator('.comparisons a[href="/software/rustdesk"]').click();
    assert.equal(await page.locator('h1').innerText(), 'RustDesk');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('all bundled logos decode and missing external images fall back to lettermarks', async () => {
  const { context, page, errors } = await pageWithChecks();
  try {
    await page.goto(base);
    const apps = await (await page.request.get(base + '/api/search.json')).json();
    const logos = apps.filter(app => app.logo?.startsWith('/logos/')).map(app => app.logo);
    assert.equal(logos.length, 76);
    await page.evaluate(urls => Promise.all(urls.map(url => {
      const image = new Image();
      image.src = url;
      return image.decode().catch(() => { throw new Error('Unable to decode ' + url); });
    })), logos);
    await page.route('https://avatars.githubusercontent.com/**', route => route.abort());
    await page.goto(base + '/software/servo');
    await page.locator('.detail-mark img').waitFor({ state: 'detached' });
    assert.ok((await page.locator('.detail-mark').textContent()).trim());
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('bookmarks persist, sync between tabs, and support keyboard removal', async () => {
  const { context, page, errors } = await pageWithChecks({ width: 320, height: 740 });
  try {
    await page.goto(base + '/explore?q=meetily');
    const save = page.getByRole('button', { name: 'Save Meetily' });
    await save.click();
    assert.equal(await save.getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Navigation menu' }).click();
    await page.getByRole('link', { name: 'Saved', exact: true }).click();
    await page.reload();
    await page.getByText('Showing 1 of 1 application').waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    const detail = await context.newPage();
    await detail.goto(base + '/software/helix');
    await detail.getByRole('button', { name: 'Save Helix' }).click();
    await page.getByText('Showing 2 of 2 applications').waitFor();
    await page.getByRole('searchbox').fill('helix');
    await page.getByText('Showing 1 of 1 application').waitFor();
    await page.getByRole('button', { name: 'Save Helix' }).press('Space');
    await detail.getByRole('button', { name: 'Save Helix', pressed: false }).waitFor({ timeout: 5000 });
    await page.getByRole('button', { name: 'Clear' }).click();
    await save.press('Enter');
    await page.getByText(/No saved apps yet/).waitFor();
    assert.equal(await page.locator(':focus').getAttribute('id'), 'find-apps');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('landmarks, control names and search announcements in both themes', async () => {
  const { context, page } = await pageWithChecks();
  try {
    await page.goto(base + '/explore');
    assert.equal(await page.getByRole('main').count(), 1);
    assert.equal(await page.getByRole('navigation', { name: 'Main navigation' }).count(), 1);
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
    for (const name of ['Feature', 'Sort']) assert.equal(await page.getByRole('combobox', { name }).count(), 1);
    assert.equal(await page.locator('[data-platform-choice=""]').count(), 1);
    assert.ok(await page.locator('[data-category-choice]').count() > 1);
    assert.equal(await page.locator('#result-status').getAttribute('aria-live'), 'polite');
    for (const theme of ['dark', 'light']) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      if (await page.locator('html').getAttribute('data-theme') !== theme) {
        await page.getByRole('button', { name: 'Switch to ' + theme + ' theme' }).click();
      }
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      const ratio = await page.evaluate(() => {
        const node = document.querySelector('.catalog-intro > p');
        const foreground = getComputedStyle(node).color;
        const background = getComputedStyle(document.body).backgroundColor;
        const luminance = color => color.match(/\d+/g).slice(0, 3).map(Number)
          .map(value => value / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
          .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
        const values = [foreground, background].map(luminance).sort((a, b) => b - a);
        return (values[0] + 0.05) / (values[1] + 0.05);
      });
      assert.ok(ratio >= 4.5, theme);
    }
  } finally {
    await context.close();
  }
});

for (const viewport of [{ width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
  test(`responsive layout and accessible search at ${viewport.width}px`, async () => {
    const { context, page, errors } = await pageWithChecks(viewport);
    try {
      await page.goto(base);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.getByRole('searchbox', { name: 'Search software' }).fill('Helix selection-first');
      await page.getByText('Showing 1 of 1 application', { exact: true }).waitFor();
      await page.locator('.card-link img').scrollIntoViewIfNeeded();
      await page.locator('.card-link img').evaluate(image => image.decode());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(await page.locator('img').evaluateAll(images => images.filter(image => !image.src.startsWith('https://avatars.githubusercontent.com/') && (!image.complete || !image.naturalWidth)).map(image => image.src)), []);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });
}

test('theme follows the system until explicitly chosen and works without transitions', async () => {
  const { context, page, errors } = await pageWithChecks({ width: 390, height: 844 });
  try {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(base);
    const toggle = page.locator('.theme');
    await page.getByRole('button', { name: 'Switch to light theme' }).waitFor();
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Switch to dark theme' }).waitFor();
    await toggle.press('Enter');
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => { document.startViewTransition = undefined; });
    await toggle.press('Space');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('compact navigation stays reachable and resets on desktop', async () => {
  const { context, page, errors } = await pageWithChecks({ width: 320, height: 740 });
  try {
    await page.goto(base);
    const menu = page.getByRole('button', { name: 'Navigation menu' });
    const nav = page.locator('#main-nav');
    for (const width of [320, 375, 390, 768, 900]) {
      await page.setViewportSize({ width, height: 740 });
      assert.ok(await page.locator('.nav-search').isVisible());
      assert.ok((await page.locator('.header').boundingBox()).height <= 60);
      assert.ok(await nav.isHidden());
      await menu.press('Enter');
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').innerText(), 'Explore');
      await page.keyboard.press('Escape');
      assert.ok(await nav.isHidden());
      assert.ok(await menu.evaluate(button => button === document.activeElement));
    }
    await menu.click();
    await page.setViewportSize({ width: 1024, height: 740 });
    await menu.waitFor({ state: 'hidden' });
    assert.ok(await nav.isVisible());
    await page.setViewportSize({ width: 390, height: 740 });
    await nav.waitFor({ state: 'hidden' });
    await menu.click();
    await nav.getByText('Categories', { exact: true }).click();
    await page.waitForURL(base + '/categories');
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});


test('Windows CLI install page serves a copyable installer and matching checksum', async () => {
  const { context, page, errors } = await pageWithChecks({ width: 390, height: 844 });
  try {
    await page.goto(base);
    await page.getByRole('link', { name: 'Download RustySoft for Windows' }).click();
    assert.equal(new URL(page.url()).pathname, '/install');
    assert.equal(await page.locator('.command:visible').count(), 0);
    const saved = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download for Windows', exact: true }).click();
    assert.equal((await saved).suggestedFilename(), 'install.ps1');
    assert.match(await page.locator('#download-note').innerText(), /install\.ps1/);
    await page.getByText('Manual setup and removal').click();
    await page.getByRole('button', { name: 'Copy RustySoft install command' }).waitFor();
    assert.equal(await page.getByRole('link', { name: 'Download for Windows', exact: true }).getAttribute('href'), '/install.ps1');
    const installer = await page.request.get(base + '/install.ps1');
    const companion = await page.request.get(base + '/rustysoft.ps1');
    const checksum = await page.request.get(base + '/rustysoft.ps1.sha256');
    for (const response of [installer, companion, checksum]) {
      assert.equal(response.status(), 200);
      assert.match(response.headers()['content-type'], /^text\/plain/);
    }
    assert.equal((await checksum.text()).trim(), createHash('sha256').update(await companion.body()).digest('hex'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test('homepage side panels follow the active theme and Windows commands are discoverable', async () => {
  const { context, page, errors } = await pageWithChecks({ width: 390, height: 844 });
  try {
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(base);
    const backgrounds = () => page.locator('.finder, .star-chart').evaluateAll(nodes => nodes.map(node => getComputedStyle(node).backgroundImage));
    for (const background of await backgrounds()) assert.match(background, /rgb\(29, 37, 68\)/);
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    for (const background of await backgrounds()) assert.match(background, /rgb\(16, 60, 53\)/);
    await page.getByRole('link', { name: 'Download RustySoft for Windows' }).click();
    await page.getByLabel('Choose software').selectOption('ripgrep');
    assert.equal(await page.locator('.command:visible').count(), 1);
    await page.getByRole('button', { name: 'Copy Windows app command' }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'rustysoft install ripgrep');
    await page.locator('#app-details').click();
    const quickInstall = page.locator('.downloads .quick-install');
    assert.equal(await quickInstall.locator('.command:visible').count(), 0);
    await quickInstall.locator('summary').click();
    await quickInstall.getByRole('button', { name: 'Copy RustySoft command' }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'rustysoft install ripgrep');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test('Windows download is reachable from categories and mobile navigation', async () => {
  const { context, page } = await pageWithChecks({ width: 320, height: 740 });
  try {
    for (const route of ['/categories', '/categories/editors']) {
      await page.goto(base + route);
      await page.getByRole('link', { name: 'Download RustySoft for Windows' }).click();
      await page.waitForURL(base + '/install');
      assert.ok(await page.getByRole('link', { name: 'Download for Windows', exact: true }).isVisible());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.goto(base + '/explore');
    await page.getByRole('button', { name: 'Navigation menu' }).click();
    await page.getByRole('link', { name: 'Download', exact: true }).click();
    await page.waitForURL(base + '/install');
  } finally { await context.close(); }
});
