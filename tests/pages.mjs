import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const origin = process.env.RUSTYSOFT_URL || 'http://127.0.0.1:3000';
const { apps } = await (await fetch(origin + '/api/catalog.json')).json();
const browser = await chromium.launch({ channel: 'msedge' });
const problems = [];
const links = new Set();
const missing = {};
for (const width of [1280, 768, 360]) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  await context.route('https://avatars.githubusercontent.com/**', route => route.abort());
  const queue = [...apps];
  async function inspect() {
    const page = await context.newPage();
    page.on('pageerror', error => problems.push([page.url(), error.message]));
    page.on('response', response => {
      if (response.status() >= 400) problems.push([page.url(), response.url()]);
    });
    while (queue.length) {
      const app = queue.shift();
      if (queue.length % 50 === 0) console.log(width, queue.length, 'remaining');
      await page.goto(origin + '/software/' + app.slug);
      const result = await page.evaluate(async () => {
        const images = [...document.images].filter(img => img.src.startsWith(location.origin));
        for (const image of images) image.loading = 'eager';
        await Promise.all(images.map(img => img.decode().catch(() => {})));
        const heading = document.querySelector('h1');
        const device = document.querySelector('#device');
        const facts = document.querySelector('.facts');
        return {
          title: heading.textContent, font: parseFloat(getComputedStyle(heading).fontSize),
          overflow: document.documentElement.scrollWidth > innerWidth,
          images: images.filter(img => !img.naturalWidth).map(img => img.src),
          missing: [...facts.querySelectorAll('.unknown')].map(span => span.parentElement.previousElementSibling.textContent),
          columns: facts.offsetLeft > device.offsetLeft,
          links: [...document.querySelectorAll('a[href]')].map(link => link.href),
          actions: document.querySelectorAll('#device:not([hidden]) > :not([hidden]):is(a,button)').length,
          summary: document.querySelector('.product-head p').textContent
        };
      });
      if (result.title !== app.name || !result.summary || result.overflow || result.images.length ||
          result.columns !== (width > 740) || result.font < (width > 740 ? 36 : 28) || result.font > 40 ||
          !result.actions) problems.push([app.slug,width,result.font,result.overflow,result.columns,result.images]);
      for (const link of result.links) {
        const url = new URL(link);
        if (url.origin === origin) links.add(url.pathname);
        else if (url.protocol !== 'https:' || url.username || url.password ||
          (link.includes('/releases/download/') && !app.builds.some(build => build.url === link))) {
          problems.push([app.slug, link]);
        }
      }
      if (width === 1280) missing[app.slug] = result.missing;
    }
  }
  await Promise.all(Array.from({ length: 4 }, inspect));
  await context.close();
  console.log(width, apps.length, 'pages checked, cumulative errors', problems.length);
}
await browser.close();
for (const path of links) {
  if (!(await fetch(origin + path, { method: 'HEAD' })).ok) problems.push(['Broken link', path]);
}
writeFileSync('.work/page-audit.json', JSON.stringify({ missing, problems }, null, 2));
console.log(links.size, 'internal destinations checked', problems.slice(0, 8));
assert.deepEqual(problems, []);
